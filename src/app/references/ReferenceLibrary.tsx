"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Reference } from "@/lib/types";

export default function ReferenceLibrary({
  references,
  members,
}: {
  references: Reference[];
  members: { id: string; name: string }[];
}) {
  const [topic, setTopic] = useState<string>("");
  const [query, setQuery] = useState("");

  const topics = useMemo(
    () => [...new Set(references.map((r) => r.topic))].sort((a, b) => a.localeCompare(b)),
    [references]
  );

  const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? "-";

  const filtered = references.filter((r) => {
    if (topic && r.topic !== topic) return false;
    if (query && !`${r.title} ${r.client ?? ""} ${r.description ?? ""}`.toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="제목/발주처/설명 검색"
          className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
        />
        <button
          onClick={() => setTopic("")}
          className={`text-xs rounded-full px-3 py-1 border ${
            topic === ""
              ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
              : "border-slate-300 dark:border-slate-600 text-slate-500"
          }`}
        >
          전체
        </button>
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={`text-xs rounded-full px-3 py-1 border ${
              topic === t
                ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
                : "border-slate-300 dark:border-slate-600 text-slate-500"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">조건에 맞는 레퍼런스가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((r) => (
              <li key={r.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <Link href={`/references/${r.id}`} className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{r.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {r.client && `${r.client} · `}
                      {memberName(r.uploadedBy)} 등록 · {r.createdAt.slice(0, 10)}
                    </p>
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs rounded-full px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {r.topic}
                    </span>
                    <a
                      href={r.driveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs rounded-md border border-slate-300 dark:border-slate-600 px-2 py-1 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      열기 ↗
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
