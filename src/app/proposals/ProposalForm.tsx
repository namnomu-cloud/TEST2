"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PROPOSAL_STATUSES } from "@/lib/constants";
import type { Proposal } from "@/lib/types";

type FormResult = { ok: true; id?: string } | { ok: false; error: string };

export default function ProposalForm({
  members,
  initial,
  action,
  submitLabel,
}: {
  members: { id: string; name: string }[];
  initial?: Proposal;
  action: (formData: FormData) => Promise<FormResult>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await action(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(result.id ? `/proposals/${result.id}` : "/proposals");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="제안서명">
          <input
            name="title"
            required
            defaultValue={initial?.title}
            placeholder="예: OO기관 정보시스템 구축 제안"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="발주처">
          <input
            name="client"
            required
            defaultValue={initial?.client}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="상태">
          <select
            name="status"
            required
            defaultValue={initial?.status ?? "준비중"}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          >
            {PROPOSAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="제출 마감일">
          <input
            type="date"
            name="dueDate"
            defaultValue={initial?.dueDate ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="기획 총괄">
          <select
            name="ownerId"
            defaultValue={initial?.ownerId ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          >
            <option value="">선택 안함</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="구글드라이브 링크 (최종본)">
          <input
            type="url"
            name="driveLink"
            defaultValue={initial?.driveLink ?? ""}
            placeholder="https://drive.google.com/..."
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
      </div>
      <Field label="개요/비고">
        <textarea
          name="description"
          rows={4}
          defaultValue={initial?.description ?? ""}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
      </Field>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "저장 중..." : submitLabel}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
      {children}
    </div>
  );
}
