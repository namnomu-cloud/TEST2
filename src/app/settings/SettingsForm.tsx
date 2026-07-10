"use client";

import { useState, useTransition } from "react";
import { updateSettingsAction } from "@/app/actions/settings";
import type { Settings } from "@/lib/types";

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateSettingsAction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          부서 공유 구글드라이브 링크
        </label>
        <input
          type="url"
          name="deptDriveUrl"
          defaultValue={settings.deptDriveUrl ?? ""}
          placeholder="https://drive.google.com/drive/folders/..."
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
        <p className="text-xs text-slate-400 mt-1">제안서/프로젝트 최종본이 보관된 부서 공유 드라이브 폴더</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          부서 실적/목표 구글시트 링크
        </label>
        <input
          type="url"
          name="deptSheetUrl"
          defaultValue={settings.deptSheetUrl ?? ""}
          placeholder="https://docs.google.com/spreadsheets/d/..."
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
        <p className="text-xs text-slate-400 mt-1">부서 전체 실적/목표를 관리하는 공유 시트</p>
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {saved && !error && <p className="text-sm text-green-600 dark:text-green-400">저장되었습니다.</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "저장 중..." : "저장"}
      </button>
    </form>
  );
}
