import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import {
  findProjectById,
  findProposalById,
  listMembers,
  listProjectMembers,
  listReferences,
  listTasks,
} from "@/lib/repositories";
import { updateProjectAction } from "@/app/actions/projects";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import TaskPanel from "@/components/tasks/TaskPanel";
import ReferencePanel from "@/components/references/ReferencePanel";
import ProjectForm from "../ProjectForm";
import ProjectMembers from "./ProjectMembers";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  const { id } = await params;

  let project, members, projectMembers, tasks, references;
  try {
    [project, members, projectMembers, tasks, references] = await Promise.all([
      findProjectById(id),
      listMembers(),
      listProjectMembers(id),
      listTasks({ scope: "project", parentId: id }),
      listReferences({ projectId: id }),
    ]);
  } catch (err) {
    return <DataErrorBox title="프로젝트를 불러오는 중 오류가 발생했습니다" error={err} />;
  }
  if (!project) notFound();

  const sourceProposal = project.sourceProposalId ? await findProposalById(project.sourceProposalId) : null;
  const activeMembers = members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name }));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="projects" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{project.title}</h2>
          {sourceProposal && (
            <Link
              href={`/proposals/${sourceProposal.id}`}
              className="shrink-0 text-sm rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              원 제안서 보기 →
            </Link>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <ProjectForm
            members={activeMembers}
            initial={project}
            sourceProposalId={project.sourceProposalId ?? undefined}
            action={updateProjectAction.bind(null, project.id)}
            submitLabel="저장"
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">참여 인력 (PM/PL)</h3>
          <ProjectMembers projectId={project.id} projectMembers={projectMembers} members={activeMembers} />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">업무</h3>
          <TaskPanel scope="project" parentId={project.id} tasks={tasks} members={activeMembers} />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">레퍼런스</h3>
          <ReferencePanel references={references} addHref={`/references/new?projectId=${project.id}`} />
        </div>
      </div>
    </main>
  );
}
