"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repositories";
import { projectMemberSchema, projectSchema } from "@/lib/validation";
import { CONVERTIBLE_PROPOSAL_STATUSES } from "@/lib/constants";
import type { ProjectMemberRole, ProjectStatus } from "@/lib/types";
import { fieldsFromForm, requireMember, type ActionResult, type CreateResult } from "./shared";

export async function createProjectAction(formData: FormData): Promise<CreateResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = projectSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const sourceProposalId = parsed.data.sourceProposalId || null;
  if (sourceProposalId) {
    const source = await repo.findProposalById(sourceProposalId);
    if (!source) return { ok: false, error: "연결하려는 제안서를 찾을 수 없습니다." };
    if (!(CONVERTIBLE_PROPOSAL_STATUSES as readonly string[]).includes(source.status)) {
      return { ok: false, error: "수주 확정된 제안서만 프로젝트로 전환할 수 있습니다." };
    }
  }

  const project = await repo.createProject({
    ...parsed.data,
    status: parsed.data.status as ProjectStatus,
    startDate: parsed.data.startDate || null,
    endDate: parsed.data.endDate || null,
    pmId: parsed.data.pmId || null,
    sourceProposalId,
    driveLink: parsed.data.driveLink || null,
    description: parsed.data.description || null,
  });

  revalidatePath("/projects");
  revalidatePath("/");
  if (sourceProposalId) revalidatePath(`/proposals/${sourceProposalId}`);
  return { ok: true, id: project.id };
}

export async function updateProjectAction(projectId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = projectSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const ok = await repo.updateProject(projectId, {
    ...parsed.data,
    status: parsed.data.status as ProjectStatus,
    startDate: parsed.data.startDate || null,
    endDate: parsed.data.endDate || null,
    pmId: parsed.data.pmId || null,
    sourceProposalId: parsed.data.sourceProposalId || null,
    driveLink: parsed.data.driveLink || null,
    description: parsed.data.description || null,
  });
  if (!ok) return { ok: false, error: "존재하지 않는 프로젝트입니다." };

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  revalidatePath("/");
  return { ok: true };
}

export async function addProjectMemberAction(projectId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = projectMemberSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  await repo.addProjectMember({
    projectId,
    memberId: parsed.data.memberId,
    role: parsed.data.role as ProjectMemberRole,
    topic: parsed.data.topic || null,
    note: parsed.data.note || null,
  });

  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}

export async function removeProjectMemberAction(projectId: string, memberRowId: string): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  await repo.removeProjectMember(memberRowId);
  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}
