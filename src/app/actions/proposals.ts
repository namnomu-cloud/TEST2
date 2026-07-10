"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repositories";
import { proposalAssignmentSchema, proposalSchema } from "@/lib/validation";
import type { ProposalStatus } from "@/lib/types";
import { fieldsFromForm, requireMember, type ActionResult, type CreateResult } from "./shared";

export async function createProposalAction(formData: FormData): Promise<CreateResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = proposalSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const proposal = await repo.createProposal({
    ...parsed.data,
    status: parsed.data.status as ProposalStatus,
    dueDate: parsed.data.dueDate || null,
    ownerId: parsed.data.ownerId || null,
    driveLink: parsed.data.driveLink || null,
    description: parsed.data.description || null,
  });

  revalidatePath("/proposals");
  revalidatePath("/");
  return { ok: true, id: proposal.id };
}

export async function updateProposalAction(proposalId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = proposalSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const ok = await repo.updateProposal(proposalId, {
    ...parsed.data,
    status: parsed.data.status as ProposalStatus,
    dueDate: parsed.data.dueDate || null,
    ownerId: parsed.data.ownerId || null,
    driveLink: parsed.data.driveLink || null,
    description: parsed.data.description || null,
  });
  if (!ok) return { ok: false, error: "존재하지 않는 제안서입니다." };

  revalidatePath(`/proposals/${proposalId}`);
  revalidatePath("/proposals");
  revalidatePath("/");
  return { ok: true };
}

export async function addProposalAssignmentAction(proposalId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = proposalAssignmentSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  await repo.addProposalAssignment({
    proposalId,
    memberId: parsed.data.memberId,
    part: parsed.data.part,
    note: parsed.data.note || null,
  });

  revalidatePath(`/proposals/${proposalId}`);
  return { ok: true };
}

export async function removeProposalAssignmentAction(
  proposalId: string,
  assignmentId: string
): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  await repo.removeProposalAssignment(assignmentId);
  revalidatePath(`/proposals/${proposalId}`);
  return { ok: true };
}
