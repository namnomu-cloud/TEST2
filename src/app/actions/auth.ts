"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { findMemberByEmail } from "@/lib/repositories";
import { createAdminSession, createMemberSession, destroyAdminSession, destroyMemberSession } from "@/lib/auth";
import { memberLoginSchema } from "@/lib/validation";

export type FormState = { error?: string } | null;

export async function loginMemberAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = memberLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const member = await findMemberByEmail(parsed.data.email);
  if (!member || !member.active) {
    return { error: "이메일 또는 비밀번호가 일치하지 않습니다." };
  }

  const valid = await bcrypt.compare(parsed.data.password, member.passwordHash);
  if (!valid) {
    return { error: "이메일 또는 비밀번호가 일치하지 않습니다." };
  }

  await createMemberSession({
    memberId: member.id,
    name: member.name,
    email: member.email,
    isAdmin: member.isAdmin,
  });
  redirect("/");
}

export async function logoutMemberAction() {
  await destroyMemberSession();
  redirect("/login");
}

export async function loginAdminAction(_prevState: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return { error: "서버에 ADMIN_PASSWORD가 설정되어 있지 않습니다." };
  }
  if (password !== adminPassword) {
    return { error: "비밀번호가 일치하지 않습니다." };
  }
  await createAdminSession();
  redirect("/admin");
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  redirect("/admin/login");
}
