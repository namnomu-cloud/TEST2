"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { createMember, findMemberByEmail, updateMember } from "@/lib/repositories";
import { memberCreateSchema } from "@/lib/validation";
import type { ActionResult } from "./shared";

export async function createMemberAction(formData: FormData): Promise<ActionResult> {
  const isAdmin = await requireAdminSession();
  if (!isAdmin) return { ok: false, error: "관리자 권한이 필요합니다." };

  const parsed = memberCreateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    isAdmin: formData.get("isAdmin") === "on",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const existing = await findMemberByEmail(parsed.data.email);
  if (existing) return { ok: false, error: "이미 등록된 이메일입니다." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await createMember({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash,
    isAdmin: parsed.data.isAdmin,
  });

  revalidatePath("/admin");
  return { ok: true };
}

export async function setMemberActiveAction(memberId: string, active: boolean): Promise<ActionResult> {
  const isAdmin = await requireAdminSession();
  if (!isAdmin) return { ok: false, error: "관리자 권한이 필요합니다." };

  const ok = await updateMember(memberId, { active });
  if (!ok) return { ok: false, error: "존재하지 않는 구성원입니다." };

  revalidatePath("/admin");
  return { ok: true };
}

export async function setMemberAdminAction(memberId: string, isAdminFlag: boolean): Promise<ActionResult> {
  const isAdmin = await requireAdminSession();
  if (!isAdmin) return { ok: false, error: "관리자 권한이 필요합니다." };

  const ok = await updateMember(memberId, { isAdmin: isAdminFlag });
  if (!ok) return { ok: false, error: "존재하지 않는 구성원입니다." };

  revalidatePath("/admin");
  return { ok: true };
}

export async function resetMemberPasswordAction(memberId: string, newPassword: string): Promise<ActionResult> {
  const isAdmin = await requireAdminSession();
  if (!isAdmin) return { ok: false, error: "관리자 권한이 필요합니다." };

  if (!newPassword || newPassword.trim().length < 4) {
    return { ok: false, error: "비밀번호는 4자 이상이어야 합니다." };
  }

  const passwordHash = await bcrypt.hash(newPassword.trim(), 10);
  const ok = await updateMember(memberId, { passwordHash });
  if (!ok) return { ok: false, error: "존재하지 않는 구성원입니다." };

  revalidatePath("/admin");
  return { ok: true };
}
