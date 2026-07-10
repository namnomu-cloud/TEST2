"use client";

import { useRef, useState, useTransition } from "react";
import { addTaskCommentAction } from "@/app/actions/tasks";
import type { TaskComment } from "@/lib/types";

export default function TaskComments({
  taskId,
  comments,
  members,
}: {
  taskId: string;
  comments: TaskComment[];
  members: { id: string; name: string }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addTaskCommentAction(taskId, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
    });
  }

  const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? "(삭제된 구성원)";

  return (
    <div className="space-y-3">
      {comments.length === 0 ? (
        <p className="text-sm text-slate-400 py-2">아직 댓글이 없습니다.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-200">{memberName(c.memberId)}</span>
              <span className="text-xs text-slate-400 ml-2">{c.createdAt.slice(0, 16).replace("T", " ")}</span>
              <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap mt-0.5">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={handleAdd} className="flex items-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <textarea
          name="body"
          required
          rows={2}
          placeholder="댓글을 입력하세요"
          className="flex-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          등록
        </button>
      </form>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
