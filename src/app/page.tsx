import Link from "next/link";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import {
  getSettings,
  listMembers,
  listProjectMembers,
  listProjects,
  listProposalAssignments,
  listProposals,
  listTasks,
} from "@/lib/repositories";
import { PROJECT_STATUS_STYLES, PROPOSAL_STATUS_STYLES, TASK_STATUS_STYLES } from "@/lib/constants";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import { BUILD_SHA } from "@/lib/build";

export default async function DashboardPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  let proposals, projects, assignments, projectMembers, members, tasks, settings;
  try {
    [proposals, projects, assignments, projectMembers, members, tasks, settings] = await Promise.all([
      listProposals(),
      listProjects(),
      listProposalAssignments(),
      listProjectMembers(),
      listMembers(),
      listTasks(),
      getSettings(),
    ]);
  } catch (err) {
    return <DataErrorBox title="데이터를 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  const memberName = (id: string | null) => members.find((m) => m.id === id)?.name ?? "-";

  const myProposalIds = new Set([
    ...proposals.filter((p) => p.ownerId === session.memberId).map((p) => p.id),
    ...assignments.filter((a) => a.memberId === session.memberId).map((a) => a.proposalId),
  ]);
  const myProjectIds = new Set([
    ...projects.filter((p) => p.pmId === session.memberId).map((p) => p.id),
    ...projectMembers.filter((m) => m.memberId === session.memberId).map((m) => m.projectId),
  ]);

  const myProposals = proposals.filter((p) => myProposalIds.has(p.id));
  const myProjects = projects.filter((p) => myProjectIds.has(p.id));
  const myTasks = tasks
    .filter((t) => t.assigneeId === session.memberId && t.status !== "완료")
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));

  const activeProposals = proposals.filter((p) => p.status === "준비중" || p.status === "제출완료");
  const activeProjects = projects.filter((p) => p.status === "준비중" || p.status === "진행중");

  const upcomingDue = proposals
    .filter((p) => p.dueDate && (p.status === "준비중" || p.status === "제출완료"))
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
    .slice(0, 5);

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="dashboard" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="내 미완료 업무" value={myTasks.length} />
          <StatTile label="내 제안서" value={myProposals.length} />
          <StatTile label="내 프로젝트" value={myProjects.length} />
          <StatTile label="진행중 프로젝트(전체)" value={activeProjects.length} />
        </div>

        {(settings.deptDriveUrl || settings.deptSheetUrl) && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap gap-3">
            {settings.deptDriveUrl && (
              <a
                href={settings.deptDriveUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                📁 부서 공유 드라이브 열기
              </a>
            )}
            {settings.deptSheetUrl && (
              <a
                href={settings.deptSheetUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                📊 부서 실적/목표 시트 열기
              </a>
            )}
          </div>
        )}

        <Panel title="내 업무" moreHref="/tasks">
          {myTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">배정된 미완료 업무가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {myTasks.slice(0, 6).map((t) => (
                <li key={t.id} className="py-2">
                  <Link href={`/tasks/${t.id}`} className="flex items-center justify-between gap-2">
                    <span className="text-sm text-slate-800 dark:text-slate-200">{t.title}</span>
                    <span className="flex items-center gap-2 shrink-0">
                      {t.dueDate && <span className="text-xs text-slate-500 tabular-nums">{t.dueDate}</span>}
                      <span className={`text-xs rounded-full px-2 py-0.5 ${TASK_STATUS_STYLES[t.status]}`}>
                        {t.status}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Panel title="내 제안서" moreHref="/proposals">
            {myProposals.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">배정된 제안서가 없습니다.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {myProposals.map((p) => (
                  <li key={p.id} className="py-2">
                    <Link href={`/proposals/${p.id}`} className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{p.title}</p>
                        <p className="text-xs text-slate-400">{p.client}</p>
                      </div>
                      <span className={`text-xs rounded-full px-2 py-0.5 shrink-0 ${PROPOSAL_STATUS_STYLES[p.status]}`}>
                        {p.status}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="내 프로젝트" moreHref="/projects">
            {myProjects.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">배정된 프로젝트가 없습니다.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {myProjects.map((p) => (
                  <li key={p.id} className="py-2">
                    <Link href={`/projects/${p.id}`} className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{p.title}</p>
                        <p className="text-xs text-slate-400">
                          {p.client} · PM {memberName(p.pmId)}
                        </p>
                      </div>
                      <span className={`text-xs rounded-full px-2 py-0.5 shrink-0 ${PROJECT_STATUS_STYLES[p.status]}`}>
                        {p.status}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <Panel title="마감 임박 제안서">
          {upcomingDue.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">마감이 임박한 제안서가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingDue.map((p) => (
                <li key={p.id} className="py-2">
                  <Link href={`/proposals/${p.id}`} className="flex items-center justify-between gap-2">
                    <span className="text-sm text-slate-800 dark:text-slate-200">{p.title}</span>
                    <span className="text-xs text-slate-500 tabular-nums">{p.dueDate}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <p className="text-center text-[10px] text-slate-300 dark:text-slate-700">
          진행중 제안서 {activeProposals.length}건 · build: {BUILD_SHA}
        </p>
      </div>
    </main>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">{value}</p>
    </div>
  );
}

function Panel({ title, moreHref, children }: { title: string; moreHref?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        {moreHref && (
          <Link href={moreHref} className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-300">
            전체 보기 →
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}
