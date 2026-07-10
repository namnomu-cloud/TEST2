"use client";

import { useRef, useState, useTransition } from "react";
import { createMemberAction } from "@/app/actions/admin";

export default function CreateMemberForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createMemberAction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">이름</label>
        <input name="name" required className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">이메일</label>
        <input type="email" name="email" required className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">초기 비밀번호 (4자 이상)</label>
        <input name="password" required minLength={4} className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-sm" />
      </div>
      <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 pb-1.5">
        <input type="checkbox" name="isAdmin" />
        도구 관리자
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-1.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "추가 중..." : "구성원 추가"}
      </button>
      {error && <p className="text-sm text-red-600 dark:text-red-400 basis-full">{error}</p>}
    </form>
  );
}
