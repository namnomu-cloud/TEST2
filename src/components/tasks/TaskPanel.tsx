"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { createTaskAction, setTaskStatusAction } from "@/app/actions/tasks";
import { TASK_STATUSES, TASK_STATUS_STYLES } from "@/lib/constants";
import type { Task, TaskScope, TaskStatus } from "@/lib/types";

export default function TaskPanel({
  scope,
  parentId,
  tasks,
  members,
}: {
  scope: TaskScope;
  parentId: string;
  tasks: Task[];
  members: { id: string; name: string }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createTaskAction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
    });
  }

  function handleStatusChange(taskId: string, status: TaskStatus) {
    startTransition(() => {
      void setTaskStatusAction(taskId, status);
    });
  }

  const memberName = (id: string | null) => members.find((m) => m.id === id)?.name ?? "미배정";

  return (
    <div className="space-y-3">
      {tasks.length === 0 ? (
        <p className="text-sm text-slate-400 py-2">등록된 업무가 없습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.map((t) => (
            <li key={t.id} className="py-2 flex items-center justify-between gap-2">
              <Link href={`/tasks/${t.id}`} className="min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{t.title}</p>
                <p className="text-xs text-slate-400">
                  {memberName(t.assigneeId)}
                  {t.dueDate && ` · ${t.dueDate}`}
                </p>
              </Link>
              <select
                value={t.status}
                onChange={(e) => handleStatusChange(t.id, e.target.value as TaskStatus)}
                disabled={pending}
                className={`text-xs rounded-full px-2 py-0.5 border-0 shrink-0 ${TASK_STATUS_STYLES[t.status]}`}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}

      <form
        ref={formRef}
        action={handleAdd}
        className="flex flex-wrap items-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
      >
        <input type="hidden" name="scope" value={scope} />
        <input type="hidden" name="parentId" value={parentId} />
        <input type="hidden" name="status" value="할일" />
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">업무</label>
          <input
            name="title"
            required
            placeholder="예: 초안 작성"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">담당자</label>
          <select
            name="assigneeId"
            defaultValue=""
            className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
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
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">마감일</label>
          <input
            type="date"
            name="dueDate"
            className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          업무 추가
        </button>
      </form>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
