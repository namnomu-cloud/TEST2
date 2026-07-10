import "server-only";
import { getMemberSession, type MemberSessionPayload } from "@/lib/auth";

export type ActionResult = { ok: true } | { ok: false; error: string };
export type CreateResult = { ok: true; id: string } | { ok: false; error: string };

export function fieldsFromForm(formData: FormData): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    obj[key] = value;
  }
  return obj;
}

// Every logged-in member may create/edit shared work items (proposals,
// projects, tasks, references) — this is a small-department collaboration
// tool, not a permissions system. isAdmin is reserved for account
// provisioning and department-wide settings.
export async function requireMember(): Promise<MemberSessionPayload | null> {
  return getMemberSession();
}
