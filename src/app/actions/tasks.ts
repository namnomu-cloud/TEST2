"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/repositories";
import { taskCommentSchema, taskSchema } from "@/lib/validation";
import type { TaskScope, TaskStatus } from "@/lib/types";
import { fieldsFromForm, requireMember, type ActionResult, type CreateResult } from "./shared";

function parentPath(scope: TaskScope, parentId: string | null): string | null {
  if (scope === "proposal" && parentId) return `/proposals/${parentId}`;
  if (scope === "project" && parentId) return `/projects/${parentId}`;
  return null;
}

export async function createTaskAction(formData: FormData): Promise<CreateResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = taskSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const task = await repo.createTask({
    ...parsed.data,
    status: parsed.data.status as TaskStatus,
    scope: parsed.data.scope as TaskScope,
    dueDate: parsed.data.dueDate || null,
    assigneeId: parsed.data.assigneeId || null,
    parentId: parsed.data.parentId || null,
    description: parsed.data.description || null,
    createdBy: session.memberId,
  });

  revalidatePath("/tasks");
  revalidatePath("/");
  const path = parentPath(task.scope, task.parentId);
  if (path) revalidatePath(path);
  return { ok: true, id: task.id };
}

export async function updateTaskAction(taskId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = taskSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  const ok = await repo.updateTask(taskId, {
    ...parsed.data,
    status: parsed.data.status as TaskStatus,
    scope: parsed.data.scope as TaskScope,
    dueDate: parsed.data.dueDate || null,
    assigneeId: parsed.data.assigneeId || null,
    parentId: parsed.data.parentId || null,
    description: parsed.data.description || null,
  });
  if (!ok) return { ok: false, error: "존재하지 않는 업무입니다." };

  revalidatePath(`/tasks/${taskId}`);
  revalidatePath("/tasks");
  revalidatePath("/");
  const path = parentPath(parsed.data.scope as TaskScope, parsed.data.parentId || null);
  if (path) revalidatePath(path);
  return { ok: true };
}

export async function setTaskStatusAction(taskId: string, status: TaskStatus): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const task = await repo.findTaskById(taskId);
  if (!task) return { ok: false, error: "존재하지 않는 업무입니다." };

  await repo.updateTask(taskId, { ...task, status });

  revalidatePath(`/tasks/${taskId}`);
  revalidatePath("/tasks");
  revalidatePath("/");
  const path = parentPath(task.scope, task.parentId);
  if (path) revalidatePath(path);
  return { ok: true };
}

export async function deleteTaskAction(taskId: string): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const task = await repo.findTaskById(taskId);
  await repo.deleteTask(taskId);

  revalidatePath("/tasks");
  revalidatePath("/");
  if (task) {
    const path = parentPath(task.scope, task.parentId);
    if (path) revalidatePath(path);
  }
  return { ok: true };
}

export async function addTaskCommentAction(taskId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireMember();
  if (!session) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = taskCommentSchema.safeParse(fieldsFromForm(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인하세요." };
  }

  await repo.addTaskComment({ taskId, memberId: session.memberId, body: parsed.data.body });
  revalidatePath(`/tasks/${taskId}`);
  return { ok: true };
}
