"use client";

import { useRef, useState, useTransition } from "react";
import { addProjectMemberAction, removeProjectMemberAction } from "@/app/actions/projects";
import { PROJECT_MEMBER_ROLES } from "@/lib/constants";
import type { ProjectMember } from "@/lib/types";

export default function ProjectMembers({
  projectId,
  projectMembers,
  members,
}: {
  projectId: string;
  projectMembers: ProjectMember[];
  members: { id: string; name: string }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addProjectMemberAction(projectId, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
    });
  }

  function handleRemove(rowId: string) {
    startTransition(async () => {
      await removeProjectMemberAction(projectId, rowId);
    });
  }

  const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? "(삭제된 구성원)";

  return (
    <div className="space-y-3">
      {projectMembers.length === 0 ? (
        <p className="text-sm text-slate-400 py-2">아직 참여자가 등록되지 않았습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {projectMembers.map((m) => (
            <li key={m.id} className="py-2 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs rounded-full px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 mr-2">
                  {m.role}
                </span>
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{memberName(m.memberId)}</span>
                {m.topic && <span className="text-sm text-slate-500 dark:text-slate-400"> · {m.topic}</span>}
                {m.note && <p className="text-xs text-slate-400 mt-0.5">{m.note}</p>}
              </div>
              <button onClick={() => handleRemove(m.id)} disabled={pending} className="text-xs text-red-500 hover:text-red-700 shrink-0">
                제거
              </button>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={handleAdd} className="flex flex-wrap items-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">구성원</label>
          <select name="memberId" required defaultValue="" className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm">
            <option value="" disabled>
              선택
            </option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">역할</label>
          <select name="role" required defaultValue="PL" className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm">
            {PROJECT_MEMBER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">담당 주제</label>
          <input name="topic" placeholder="예: 데이터분석" className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">비고</label>
          <input name="note" placeholder="선택 입력" className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
        </div>
        <button type="submit" disabled={pending} className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 text-sm font-medium hover:opacity-90 disabled:opacity-50">
          참여자 추가
        </button>
      </form>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
