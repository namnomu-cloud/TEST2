import Link from "next/link";
import LogoutButton from "./LogoutButton";

type Tab = "dashboard" | "proposals" | "projects" | "tasks" | "references" | "settings";

const TABS: { key: Tab; href: string; label: string }[] = [
  { key: "dashboard", href: "/", label: "대시보드" },
  { key: "proposals", href: "/proposals", label: "제안서" },
  { key: "projects", href: "/projects", label: "프로젝트" },
  { key: "tasks", href: "/tasks", label: "내 업무" },
  { key: "references", href: "/references", label: "레퍼런스" },
];

export default function Nav({
  active,
  memberName,
  isAdmin,
}: {
  active: Tab;
  memberName: string;
  isAdmin: boolean;
}) {
  const tabs = isAdmin ? [...TABS, { key: "settings" as const, href: "/settings", label: "설정" }] : TABS;

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">업무관리 도구</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{memberName}님</p>
        </div>
        <LogoutButton />
      </div>
      <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
              active === t.key
                ? "border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
