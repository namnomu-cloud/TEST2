import { randomUUID } from "crypto";
import { getGoogleAccessToken } from "./googleAuth";

export type UploadedDriveFile = { id: string; webViewLink: string; name: string };

function buildMultipartBody(
  boundary: string,
  metadata: Record<string, unknown>,
  file: { type: string; buffer: Buffer }
): Buffer {
  const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`;
  const filePartHeader = `--${boundary}\r\nContent-Type: ${file.type || "application/octet-stream"}\r\n\r\n`;
  const closing = `\r\n--${boundary}--`;
  return Buffer.concat([
    Buffer.from(metaPart, "utf-8"),
    Buffer.from(filePartHeader, "utf-8"),
    file.buffer,
    Buffer.from(closing, "utf-8"),
  ]);
}

// Uploads into a Drive folder that has already been shared with the service
// account as Editor (same setup pattern as sharing the spreadsheet). Files
// created inside a shared folder inherit that folder's sharing, so anyone
// with folder access can already open the resulting webViewLink.
export async function uploadFileToDrive(file: {
  name: string;
  type: string;
  buffer: Buffer;
}): Promise<UploadedDriveFile> {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!folderId) {
    throw new Error("GOOGLE_DRIVE_FOLDER_ID 환경변수가 설정되어 있지 않습니다.");
  }
  const token = await getGoogleAccessToken();
  const boundary = `boundary_${randomUUID()}`;
  const body = buildMultipartBody(boundary, { name: file.name, parents: [folderId] }, file);

  const res = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink,name",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      // Buffer's backing ArrayBufferLike isn't structurally assignable to
      // fetch's BodyInit (which wants a concrete ArrayBuffer) — copy into a
      // plain Uint8Array to satisfy the type without changing the bytes sent.
      body: new Uint8Array(body),
    }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`구글드라이브 업로드 오류 (${res.status}): ${text.slice(0, 500)}`);
  }
  const data = (await res.json()) as UploadedDriveFile;
  return data;
}
