import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { findProjectById, findProposalById, findTaskById, listMembers, listTaskComments } from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import TaskEditForm from "./TaskEditForm";
import TaskComments from "./TaskComments";

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  const { id } = await params;

  let task, members, comments;
  try {
    [task, members, comments] = await Promise.all([findTaskById(id), listMembers(), listTaskComments(id)]);
  } catch (err) {
    return <DataErrorBox title="업무를 불러오는 중 오류가 발생했습니다" error={err} />;
  }
  if (!task) notFound();

  let parent: { label: string; href: string } | null = null;
  if (task.scope === "proposal" && task.parentId) {
    const p = await findProposalById(task.parentId);
    if (p) parent = { label: `제안서 · ${p.title}`, href: `/proposals/${p.id}` };
  } else if (task.scope === "project" && task.parentId) {
    const p = await findProjectById(task.parentId);
    if (p) parent = { label: `프로젝트 · ${p.title}`, href: `/projects/${p.id}` };
  }

  const activeMembers = members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name }));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="tasks" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{task.title}</h2>
          {parent && (
            <Link href={parent.href} className="text-sm text-slate-400 hover:underline">
              {parent.label}
            </Link>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <TaskEditForm
            task={task}
            members={activeMembers}
            canDelete={task.createdBy === session.memberId || task.assigneeId === session.memberId}
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">댓글</h3>
          <TaskComments taskId={task.id} comments={comments} members={activeMembers} />
        </div>
      </div>
    </main>
  );
}
