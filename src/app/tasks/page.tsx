import Link from "next/link";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { listMembers, listProjects, listProposals, listTasks } from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import TaskStatusSelect from "@/components/tasks/TaskStatusSelect";
import PersonalTaskQuickAdd from "./PersonalTaskQuickAdd";

export default async function TasksPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  let tasks, members, proposals, projects;
  try {
    [tasks, members, proposals, projects] = await Promise.all([
      listTasks(),
      listMembers(),
      listProposals(),
      listProjects(),
    ]);
  } catch (err) {
    return <DataErrorBox title="업무 목록을 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  const myTasks = tasks
    .filter((t) => t.assigneeId === session.memberId || t.createdBy === session.memberId)
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "완료" ? 1 : b.status === "완료" ? -1 : 0;
      return (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999");
    });

  const memberName = (id: string | null) => members.find((m) => m.id === id)?.name ?? "미배정";
  const parentInfo = (scope: string, parentId: string | null) => {
    if (scope === "proposal" && parentId) {
      const p = proposals.find((x) => x.id === parentId);
      return p ? { label: `제안서 · ${p.title}`, href: `/proposals/${p.id}` } : null;
    }
    if (scope === "project" && parentId) {
      const p = projects.find((x) => x.id === parentId);
      return p ? { label: `프로젝트 · ${p.title}`, href: `/projects/${p.id}` } : null;
    }
    return null;
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="tasks" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">내 업무</h2>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <PersonalTaskQuickAdd
            members={members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name }))}
            currentMemberId={session.memberId}
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {myTasks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">배정되었거나 만든 업무가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {myTasks.map((t) => {
                const parent = parentInfo(t.scope, t.parentId);
                return (
                  <li key={t.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/tasks/${t.id}`} className="text-sm font-medium text-slate-800 dark:text-slate-200 hover:underline">
                        {t.title}
                      </Link>
                      <p className="text-xs text-slate-400 mt-0.5">
                        담당 {memberName(t.assigneeId)}
                        {t.dueDate && ` · ${t.dueDate}`}
                        {parent && (
                          <>
                            {" · "}
                            <Link href={parent.href} className="hover:underline">
                              {parent.label}
                            </Link>
                          </>
                        )}
                      </p>
                    </div>
                    <TaskStatusSelect taskId={t.id} status={t.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
