import { getGoogleAccessToken } from "./googleAuth";

export const SHEET_HEADERS = {
  Members: ["id", "name", "email", "passwordHash", "isAdmin", "active", "createdAt"],
  Proposals: [
    "id",
    "title",
    "client",
    "status",
    "dueDate",
    "ownerId",
    "driveLink",
    "linkedProjectId",
    "description",
    "createdAt",
    "updatedAt",
  ],
  ProposalAssignments: ["id", "proposalId", "memberId", "part", "note", "createdAt"],
  Projects: [
    "id",
    "title",
    "client",
    "status",
    "startDate",
    "endDate",
    "pmId",
    "sourceProposalId",
    "driveLink",
    "description",
    "createdAt",
    "updatedAt",
  ],
  ProjectMembers: ["id", "projectId", "memberId", "role", "topic", "note", "createdAt"],
  Tasks: [
    "id",
    "title",
    "description",
    "status",
    "dueDate",
    "assigneeId",
    "scope",
    "parentId",
    "createdBy",
    "createdAt",
    "updatedAt",
  ],
  TaskComments: ["id", "taskId", "memberId", "body", "createdAt"],
  References: [
    "id",
    "title",
    "topic",
    "client",
    "driveLink",
    "fileName",
    "description",
    "proposalId",
    "projectId",
    "uploadedBy",
    "createdAt",
  ],
  // Single-row settings sheet (upserted, never appended to).
  Settings: ["id", "deptDriveUrl", "deptSheetUrl", "updatedAt"],
} as const;

export type SheetName = keyof typeof SHEET_HEADERS;
export type CellValue = string | number | boolean;
export type RowData = Record<string, unknown>;
export type IndexedRow = { rowNumber: number; data: RowData };

// Talks to the Google Sheets API v4 directly over fetch rather than a client
// library, so we control column order (SHEET_HEADERS) and row numbers
// explicitly with no hidden client-side cache to get out of sync.

function columnLetter(n: number): string {
  let s = "";
  let x = n;
  while (x > 0) {
    const rem = (x - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
}

function getSheetId(): string {
  const id = process.env.GOOGLE_SHEET_ID;
  if (!id) {
    throw new Error("GOOGLE_SHEET_ID 환경변수가 설정되어 있지 않습니다.");
  }
  return id;
}

const MAX_RETRIES = 4;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Google's Sheets API enforces per-minute read/write quotas shared across all
// users of this service account. Retry transient failures (429 / 5xx) with
// exponential backoff + jitter instead of failing the request outright;
// anything else (bad request, auth, permission, not found) is a real error.
async function sheetsApiFetch(path: string, init?: RequestInit): Promise<unknown> {
  const token = await getGoogleAccessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${getSheetId()}${path}`;

  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });

    if (res.ok) {
      if (res.status === 204) return null;
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    }

    const text = await res.text().catch(() => "");
    const retryable = res.status === 429 || res.status >= 500;
    lastError = new Error(`구글 시트 API 오류 (${res.status}): ${text.slice(0, 500)}`);
    if (!retryable || attempt === MAX_RETRIES) {
      throw lastError;
    }
    const backoffMs = 400 * 2 ** attempt + Math.random() * 250;
    await sleep(backoffMs);
  }
  throw lastError ?? new Error("구글 시트 API 요청에 실패했습니다.");
}

type SpreadsheetMeta = { sheets: Record<string, { sheetId: number; title: string }> };

const globalForSheets = globalThis as unknown as {
  sheetsMetaPromise?: Promise<SpreadsheetMeta>;
  sheetsEnsureQueue?: Promise<unknown>;
};

type SpreadsheetGetResponse = {
  sheets?: Array<{ properties: { sheetId: number; title: string } }>;
};

async function fetchSpreadsheetMeta(): Promise<SpreadsheetMeta> {
  const data = (await sheetsApiFetch(
    "?fields=sheets.properties(sheetId,title)"
  )) as SpreadsheetGetResponse | null;
  const sheets: SpreadsheetMeta["sheets"] = {};
  for (const s of data?.sheets ?? []) {
    sheets[s.properties.title] = { sheetId: s.properties.sheetId, title: s.properties.title };
  }
  return { sheets };
}

async function getMeta(forceRefresh = false): Promise<SpreadsheetMeta> {
  if (!globalForSheets.sheetsMetaPromise || forceRefresh) {
    globalForSheets.sheetsMetaPromise = fetchSpreadsheetMeta();
  }
  return globalForSheets.sheetsMetaPromise;
}

function range(name: SheetName, a1: string): string {
  return `${name}!${a1}`;
}

async function ensureSheetExists(name: SheetName): Promise<{ sheetId: number; title: string }> {
  const meta = await getMeta();
  let info = meta.sheets[name];
  if (!info) {
    // Read the newly created sheet's id straight out of the batchUpdate response
    // instead of re-fetching spreadsheet metadata afterward, since an immediate
    // GET right after the write can intermittently lag behind the write.
    const data = (await sheetsApiFetch(":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: [{ addSheet: { properties: { title: name } } }] }),
    })) as { replies?: Array<{ addSheet?: { properties: { sheetId: number; title: string } } }> } | null;
    const created = data?.replies?.[0]?.addSheet?.properties;
    if (!created) {
      throw new Error(`시트 "${name}" 생성 응답에 시트 정보가 없습니다.`);
    }
    info = { sheetId: created.sheetId, title: created.title };
    meta.sheets[name] = info;
  }
  await sheetsApiFetch(`/values/${encodeURIComponent(range(name, "A1"))}?valueInputOption=RAW`, {
    method: "PUT",
    body: JSON.stringify({ values: [[...SHEET_HEADERS[name]]] }),
  });
  return info;
}

// Serializes sheet lookups/creations so concurrent first-time reads of
// several tabs don't race each other's addSheet + header-write calls.
async function getSheetInfo(name: SheetName): Promise<{ sheetId: number; title: string }> {
  const queue = globalForSheets.sheetsEnsureQueue ?? Promise.resolve();
  const result = queue.then(() => ensureSheetExists(name));
  globalForSheets.sheetsEnsureQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

export async function readRowsWithIndex(name: SheetName): Promise<IndexedRow[]> {
  await getSheetInfo(name);
  const headers = SHEET_HEADERS[name];
  const lastCol = columnLetter(headers.length);
  const data = (await sheetsApiFetch(
    `/values/${encodeURIComponent(range(name, `A2:${lastCol}`))}?valueRenderOption=UNFORMATTED_VALUE`
  )) as { values?: unknown[][] } | null;
  const values: unknown[][] = data?.values ?? [];
  return values.map((row, i) => {
    const obj: RowData = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx];
    });
    return { rowNumber: i + 2, data: obj };
  });
}

export async function readRows(name: SheetName): Promise<RowData[]> {
  return (await readRowsWithIndex(name)).map((r) => r.data);
}

export async function appendRow(name: SheetName, values: Record<string, CellValue>): Promise<void> {
  await getSheetInfo(name);
  const headers = SHEET_HEADERS[name];
  const rowValues = headers.map((h) => values[h] ?? "");
  await sheetsApiFetch(
    `/values/${encodeURIComponent(range(name, "A1"))}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    { method: "POST", body: JSON.stringify({ values: [rowValues] }) }
  );
}

export async function updateRowAt(
  name: SheetName,
  rowNumber: number,
  values: Record<string, CellValue>
): Promise<void> {
  const headers = SHEET_HEADERS[name];
  const lastCol = columnLetter(headers.length);
  const rowValues = headers.map((h) => values[h] ?? "");
  await sheetsApiFetch(
    `/values/${encodeURIComponent(range(name, `A${rowNumber}:${lastCol}${rowNumber}`))}?valueInputOption=USER_ENTERED`,
    { method: "PUT", body: JSON.stringify({ values: [rowValues] }) }
  );
}

export async function deleteRowAt(name: SheetName, rowNumber: number): Promise<void> {
  const { sheetId } = await getSheetInfo(name);
  await sheetsApiFetch(":batchUpdate", {
    method: "POST",
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: { sheetId, dimension: "ROWS", startIndex: rowNumber - 1, endIndex: rowNumber },
          },
        },
      ],
    }),
  });
}

export function toBool(value: unknown): boolean {
  return value === true || value === "true" || value === "TRUE";
}

export function toNullableStr(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const s = String(value);
  return s === "" ? null : s;
}
