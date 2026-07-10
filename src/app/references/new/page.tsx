import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { listProjects, listProposals, listReferences } from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import ReferenceForm from "../ReferenceForm";

export default async function NewReferencePage({
  searchParams,
}: {
  searchParams: Promise<{ proposalId?: string; projectId?: string }>;
}) {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  const { proposalId, projectId } = await searchParams;

  let proposals, projects, references;
  try {
    [proposals, projects, references] = await Promise.all([listProposals(), listProjects(), listReferences()]);
  } catch (err) {
    return <DataErrorBox title="데이터를 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  const topics = [...new Set(references.map((r) => r.topic))].sort((a, b) => a.localeCompare(b));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="references" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">새 레퍼런스</h2>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <ReferenceForm
            proposalId={proposalId}
            projectId={projectId}
            proposals={proposals.map((p) => ({ id: p.id, title: p.title }))}
            projects={projects.map((p) => ({ id: p.id, title: p.title }))}
            topics={topics}
            uploadEnabled={Boolean(process.env.GOOGLE_DRIVE_FOLDER_ID)}
          />
        </div>
      </div>
    </main>
  );
}
