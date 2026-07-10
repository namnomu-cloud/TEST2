"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteReferenceAction, updateReferenceMetaAction } from "@/app/actions/references";
import type { Reference } from "@/lib/types";

export default function ReferenceEditForm({ reference, topics }: { reference: Reference; topics: string[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await updateReferenceMetaAction(reference.id, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm("이 레퍼런스를 삭제하시겠습니까? (업로드된 파일은 드라이브에 남아있습니다)")) return;
    startTransition(async () => {
      await deleteReferenceAction(reference.id);
      router.push("/references");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">제목</label>
        <input
          name="title"
          required
          defaultValue={reference.title}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">주제</label>
          <input
            name="topic"
            required
            list="topic-suggestions"
            defaultValue={reference.topic}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
          <datalist id="topic-suggestions">
            {topics.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">발주처</label>
          <input
            name="client"
            defaultValue={reference.client ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">설명</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={reference.description ?? ""}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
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
        <button type="button" onClick={handleDelete} disabled={pending} className="text-sm text-red-500 hover:text-red-700">
          삭제
        </button>
      </div>
    </form>
  );
}
