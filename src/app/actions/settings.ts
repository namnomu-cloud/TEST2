"use server";

import { revalidatePath } from "next/cache";
import { updateSettings } from "@/lib/repositories";
import { settingsSchema } from "@/lib/validation";
import { fieldsFromForm, requireMember, type ActionResult } from "./shared";

export async function updateSettingsAction(formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };
  if (!session.isAdmin) return { ok: false, error: "관리자 권한이 필요합니다." };

  const parsed = settingsSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  await updateSettings({
    deptDriveUrl: parsed.data.deptDriveUrl || null,
    deptSheetUrl: parsed.data.deptSheetUrl || null,
  });

  revalidatePath("/settings");
  revalidatePath("/");
  return { ok: true };
}
