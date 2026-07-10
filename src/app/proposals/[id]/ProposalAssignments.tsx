"use client";

import { useRef, useState, useTransition } from "react";
import { addProposalAssignmentAction, removeProposalAssignmentAction } from "@/app/actions/proposals";
import type { ProposalAssignment } from "@/lib/types";

export default function ProposalAssignments({
  proposalId,
  assignments,
  members,
}: {
  proposalId: string;
  assignments: ProposalAssignment[];
  members: { id: string; name: string }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addProposalAssignmentAction(proposalId, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
    });
  }

  function handleRemove(assignmentId: string) {
    startTransition(async () => {
      await removeProposalAssignmentAction(proposalId, assignmentId);
    });
  }

  const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? "(삭제된 구성원)";

  return (
    <div className="space-y-3">
      {assignments.length === 0 ? (
        <p className="text-sm text-slate-400 py-2">아직 분담이 등록되지 않았습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {assignments.map((a) => (
            <li key={a.id} className="py-2 flex items-center justify-between gap-2">
              <div>
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{memberName(a.memberId)}</span>
                <span className="text-sm text-slate-500 dark:text-slate-400"> · {a.part}</span>
                {a.note && <p className="text-xs text-slate-400 mt-0.5">{a.note}</p>}
              </div>
              <button onClick={() => handleRemove(a.id)} disabled={pending} className="text-xs text-red-500 hover:text-red-700 shrink-0">
                제거
              </button>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={handleAdd} className="flex flex-wrap items-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">담당자</label>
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
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">담당 파트</label>
          <input name="part" required placeholder="예: 기술제안" className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">비고</label>
          <input name="note" placeholder="선택 입력" className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
        </div>
        <button type="submit" disabled={pending} className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 text-sm font-medium hover:opacity-90 disabled:opacity-50">
          분담 추가
        </button>
      </form>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
