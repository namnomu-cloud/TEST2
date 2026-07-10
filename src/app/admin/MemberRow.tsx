"use client";

import { useState, useTransition } from "react";
import { resetMemberPasswordAction, setMemberActiveAction, setMemberAdminAction } from "@/app/actions/admin";
import type { Member } from "@/lib/types";

export default function MemberRow({ member }: { member: Member }) {
  const [resetting, setResetting] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleToggleActive() {
    startTransition(async () => {
      await setMemberActiveAction(member.id, !member.active);
    });
  }

  function handleToggleAdmin() {
    startTransition(async () => {
      await setMemberAdminAction(member.id, !member.isAdmin);
    });
  }

  function handleResetPassword() {
    setError(null);
    startTransition(async () => {
      const result = await resetMemberPasswordAction(member.id, newPassword);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setResetting(false);
      setNewPassword("");
    });
  }

  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/50 align-top">
      <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">{member.name}</td>
      <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{member.email}</td>
      <td className="px-3 py-2 text-center">
        <button
          onClick={handleToggleAdmin}
          disabled={pending}
          className={`text-xs rounded-full px-2 py-0.5 ${
            member.isAdmin
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
              : "border border-slate-300 dark:border-slate-600 text-slate-500"
          }`}
        >
          {member.isAdmin ? "관리자" : "일반"}
        </button>
      </td>
      <td className="px-3 py-2 text-center">
        <button
          onClick={handleToggleActive}
          disabled={pending}
          className={`text-xs rounded-full px-2 py-0.5 ${
            member.active
              ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
              : "bg-slate-200 text-slate-500 dark:bg-slate-800"
          }`}
        >
          {member.active ? "활성" : "비활성"}
        </button>
      </td>
      <td className="px-3 py-2">
        {resetting ? (
          <div className="flex flex-col gap-1">
            <div className="flex gap-1">
              <input
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="새 비밀번호"
                className="rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-xs w-28"
              />
              <button onClick={handleResetPassword} disabled={pending} className="text-xs rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-2 py-1">
                저장
              </button>
              <button
                onClick={() => {
                  setResetting(false);
                  setError(null);
                }}
                className="text-xs text-slate-500"
              >
                취소
              </button>
            </div>
            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          </div>
        ) : (
          <button onClick={() => setResetting(true)} className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100">
            비밀번호 재설정
          </button>
        )}
      </td>
    </tr>
  );
}
