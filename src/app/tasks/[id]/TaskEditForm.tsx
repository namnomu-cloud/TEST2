"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteTaskAction, updateTaskAction } from "@/app/actions/tasks";
import { TASK_STATUSES } from "@/lib/constants";
import type { Task } from "@/lib/types";

export default function TaskEditForm({
  task,
  members,
  canDelete,
}: {
  task: Task;
  members: { id: string; name: string }[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await updateTaskAction(task.id, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm("이 업무를 삭제하시겠습니까?")) return;
    startTransition(async () => {
      await deleteTaskAction(task.id);
      router.push("/tasks");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="scope" value={task.scope} />
      <input type="hidden" name="parentId" value={task.parentId ?? ""} />

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">제목</label>
        <input
          name="title"
          required
          defaultValue={task.title}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">설명</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={task.description ?? ""}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">상태</label>
          <select
            name="status"
            defaultValue={task.status}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">담당자</label>
          <select
            name="assigneeId"
            defaultValue={task.assigneeId ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          >
            <option value="">미배정</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">마감일</label>
          <input
            type="date"
            name="dueDate"
            defaultValue={task.dueDate ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="flex items-center justify-between">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "저장 중..." : "저장"}
        </button>
        {canDelete && (
          <button type="button" onClick={handleDelete} disabled={pending} className="text-sm text-red-500 hover:text-red-700">
            삭제
          </button>
        )}
      </div>
    </form>
  );
}
