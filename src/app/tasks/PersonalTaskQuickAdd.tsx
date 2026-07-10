"use client";

import { useRef, useState, useTransition } from "react";
import { createTaskAction } from "@/app/actions/tasks";

export default function PersonalTaskQuickAdd({
  members,
  currentMemberId,
}: {
  members: { id: string; name: string }[];
  currentMemberId: string;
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

  return (
    <form ref={formRef} action={handleAdd} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="scope" value="personal" />
      <input type="hidden" name="status" value="할일" />
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">새 업무</label>
        <input
          name="title"
          required
          placeholder="예: 회의 준비"
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">담당자</label>
        <select
          name="assigneeId"
          defaultValue={currentMemberId}
          className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
        >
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
      {error && <p className="text-sm text-red-600 dark:text-red-400 basis-full">{error}</p>}
    </form>
  );
}
