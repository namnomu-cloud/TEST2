"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repositories";
import { uploadFileToDrive } from "@/lib/drive";
import { referenceLinkSchema, referenceMetaSchema } from "@/lib/validation";
import { fieldsFromForm, requireMember, type ActionResult, type CreateResult } from "./shared";

function referencePaths(proposalId: string | null, projectId: string | null): string[] {
  const paths = ["/references", "/"];
  if (proposalId) paths.push(`/proposals/${proposalId}`);
  if (projectId) paths.push(`/projects/${projectId}`);
  return paths;
}

// 팀원이 이미 구글드라이브에 올려둔 자료의 링크를 붙여넣어 레퍼런스로 등록.
export async function createReferenceLinkAction(formData: FormData): Promise<CreateResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = referenceLinkSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const reference = await repo.createReference({
    title: parsed.data.title,
    topic: parsed.data.topic,
    client: parsed.data.client || null,
    driveLink: parsed.data.driveLink,
    fileName: null,
    description: parsed.data.description || null,
    proposalId: parsed.data.proposalId || null,
    projectId: parsed.data.projectId || null,
    uploadedBy: session.memberId,
  });

  for (const path of referencePaths(reference.proposalId, reference.projectId)) revalidatePath(path);
  return { ok: true, id: reference.id };
}

// 팀원이 파일을 직접 업로드 — 부서 공유 드라이브 폴더(GOOGLE_DRIVE_FOLDER_ID)에
// 저장되고, 해당 폴더에 이미 접근 권한이 있는 팀원 누구나 바로 열어볼 수 있다.
export async function uploadReferenceFileAction(formData: FormData): Promise<CreateResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = referenceMetaSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "업로드할 파일을 선택하세요." };
  }

  let uploaded;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    uploaded = await uploadFileToDrive({ name: file.name, type: file.type, buffer });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `파일 업로드 중 오류가 발생했습니다: ${message}` };
  }

  const reference = await repo.createReference({
    title: parsed.data.title,
    topic: parsed.data.topic,
    client: parsed.data.client || null,
    driveLink: uploaded.webViewLink,
    fileName: uploaded.name,
    description: parsed.data.description || null,
    proposalId: parsed.data.proposalId || null,
    projectId: parsed.data.projectId || null,
    uploadedBy: session.memberId,
  });

  for (const path of referencePaths(reference.proposalId, reference.projectId)) revalidatePath(path);
  return { ok: true, id: reference.id };
}

export async function updateReferenceMetaAction(referenceId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = referenceMetaSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const ok = await repo.updateReferenceMeta(referenceId, {
    title: parsed.data.title,
    topic: parsed.data.topic,
    client: parsed.data.client || null,
    description: parsed.data.description || null,
  });
  if (!ok) return { ok: false, error: "존재하지 않는 레퍼런스입니다." };

  revalidatePath("/references");
  revalidatePath(`/references/${referenceId}`);
  return { ok: true };
}

export async function deleteReferenceAction(referenceId: string): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const reference = await repo.findReferenceById(referenceId);
  await repo.deleteReference(referenceId);

  if (reference) {
    for (const path of referencePaths(reference.proposalId, reference.projectId)) revalidatePath(path);
  }
  return { ok: true };
}
