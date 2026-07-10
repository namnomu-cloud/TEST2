import Link from "next/link";
import type { Reference } from "@/lib/types";

export default function ReferencePanel({
  references,
  addHref,
}: {
  references: Reference[];
  addHref: string;
}) {
  return (
    <div className="space-y-3">
      {references.length === 0 ? (
        <p className="text-sm text-slate-400 py-2">등록된 레퍼런스가 없습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {references.map((r) => (
            <li key={r.id} className="py-2">
              <a
                href={r.driveLink}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-slate-800 dark:text-slate-200 hover:underline"
              >
                {r.title}
              </a>
              <p className="text-xs text-slate-400">
                {r.topic}
                {r.client && ` · ${r.client}`}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link
        href={addHref}
        className="inline-block text-sm rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        레퍼런스 추가
      </Link>
    </div>
  );
}
