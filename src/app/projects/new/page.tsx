import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { findProposalById, listMembers } from "@/lib/repositories";
import { createProjectAction } from "@/app/actions/projects";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import ProjectForm from "../ProjectForm";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ fromProposal?: string }>;
}) {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  const { fromProposal } = await searchParams;

  let members;
  try {
    members = await listMembers();
  } catch (err) {
    return <DataErrorBox title="구성원 목록을 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  const sourceProposal = fromProposal ? await findProposalById(fromProposal) : null;

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="projects" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">새 프로젝트</h2>
        {sourceProposal && (
          <p className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3">
            제안서 <span className="font-medium">&quot;{sourceProposal.title}&quot;</span>에서 전환합니다. 제안서를
            작성한 인력과 프로젝트 수행 인력이 다를 수 있으니, PM과 참여자를 다시 확인해 등록하세요.
          </p>
        )}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <ProjectForm
            members={members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name }))}
            defaultTitle={sourceProposal?.title}
            defaultClient={sourceProposal?.client}
            defaultDriveLink={sourceProposal?.driveLink ?? undefined}
            sourceProposalId={sourceProposal?.id}
            action={createProjectAction}
            submitLabel="프로젝트 등록"
          />
        </div>
      </div>
    </main>
  );
}
