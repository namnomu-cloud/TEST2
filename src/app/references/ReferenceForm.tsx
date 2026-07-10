"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createReferenceLinkAction, uploadReferenceFileAction } from "@/app/actions/references";

export default function ReferenceForm({
  proposalId,
  projectId,
  proposals,
  projects,
  topics,
  uploadEnabled,
}: {
  proposalId?: string;
  projectId?: string;
  proposals: { id: string; title: string }[];
  projects: { id: string; title: string }[];
  topics: string[];
  uploadEnabled: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"upload" | "link">(uploadEnabled ? "upload" : "link");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const action = mode === "upload" ? uploadReferenceFileAction : createReferenceLinkAction;
      const result = await action(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/references/${result.id}`);
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {proposalId && <input type="hidden" name="proposalId" value={proposalId} />}
      {projectId && <input type="hidden" name="projectId" value={projectId} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="제목">
          <input
            name="title"
            required
            placeholder="예: OO기관 제안 기술제안서"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="주제">
          <input
            name="topic"
            required
            list="topic-suggestions"
            placeholder="예: 데이터분석, AI모델링"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
          <datalist id="topic-suggestions">
            {topics.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Field>
        <Field label="발주처 (선택)">
          <input
            name="client"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
        {!proposalId && (
          <Field label="관련 제안서 (선택)">
            <select
              name="proposalId"
              defaultValue=""
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            >
              <option value="">선택 안함</option>
              {proposals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </Field>
        )}
        {!projectId && (
          <Field label="관련 프로젝트 (선택)">
            <select
              name="projectId"
              defaultValue=""
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            >
              <option value="">선택 안함</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>

      <Field label="설명 (선택)">
        <textarea
          name="description"
          rows={3}
          placeholder="어떤 상황에 참고하면 좋은지 간단히 남겨주세요"
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
        />
      </Field>

      {uploadEnabled && (
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={mode === "upload"} onChange={() => setMode("upload")} />
            파일 업로드
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={mode === "link"} onChange={() => setMode("link")} />
            구글드라이브 링크 붙여넣기
          </label>
        </div>
      )}

      {mode === "upload" ? (
        <Field label="파일">
          <input
            type="file"
            name="file"
            required
            className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:text-white dark:file:bg-slate-100 dark:file:text-slate-900 file:px-3 file:py-1.5 file:text-sm"
          />
          <p className="text-xs text-slate-400 mt-1">부서 공유 드라이브 폴더에 업로드되어 접근 권한이 있는 팀원 누구나 열어볼 수 있습니다.</p>
        </Field>
      ) : (
        <Field label="구글드라이브 링크">
          <input
            type="url"
            name="driveLink"
            required={mode === "link"}
            placeholder="https://drive.google.com/..."
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </Field>
      )}

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "저장 중..." : "레퍼런스 등록"}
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
