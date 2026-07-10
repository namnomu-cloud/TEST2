"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PROJECT_STATUSES } from "@/lib/constants";
import type { Project } from "@/lib/types";

type FormResult = { ok: true; id?: string } | { ok: false; error: string };

export default function ProjectForm({
  members,
  initial,
  defaultTitle,
  defaultClient,
  defaultDriveLink,
  sourceProposalId,
  action,
  submitLabel,
}: {
  members: { id: string; name: string }[];
  initial?: Project;
  defaultTitle?: string;
  defaultClient?: string;
  defaultDriveLink?: string;
  sourceProposalId?: string;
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
      router.push(result.id ? `/projects/${result.id}` : "/projects");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {sourceProposalId && <input type="hidden" name="sourceProposalId" value={sourceProposalId} />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="프로젝트명">
          <input
            name="title"
            required
            defaultValue={initial?.title ?? defaultTitle}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="발주처">
          <input
            name="client"
            required
            defaultValue={initial?.client ?? defaultClient}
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
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="총괄 PM">
          <select
            name="pmId"
            defaultValue={initial?.pmId ?? ""}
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
        <Field label="시작일">
          <input
            type="date"
            name="startDate"
            defaultValue={initial?.startDate ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="종료일">
          <input
            type="date"
            name="endDate"
            defaultValue={initial?.endDate ?? ""}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="구글드라이브 링크 (보고서)">
          <input
            type="url"
            name="driveLink"
            defaultValue={initial?.driveLink ?? defaultDriveLink}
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
