import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import {
  findProjectById,
  findProposalById,
  findReferenceById,
  listMembers,
  listReferences,
} from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import ReferenceEditForm from "./ReferenceEditForm";

export default async function ReferenceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  const { id } = await params;

  let reference, members, allReferences;
  try {
    [reference, members, allReferences] = await Promise.all([
      findReferenceById(id),
      listMembers(),
      listReferences(),
    ]);
  } catch (err) {
    return <DataErrorBox title="레퍼런스를 불러오는 중 오류가 발생했습니다" error={err} />;
  }
  if (!reference) notFound();

  const uploader = members.find((m) => m.id === reference.uploadedBy)?.name ?? "-";
  const proposal = reference.proposalId ? await findProposalById(reference.proposalId) : null;
  const project = reference.projectId ? await findProjectById(reference.projectId) : null;
  const topics = [...new Set(allReferences.map((r) => r.topic))].sort((a, b) => a.localeCompare(b));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="references" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{reference.title}</h2>
          <a
            href={reference.driveLink}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-sm rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 font-medium hover:opacity-90"
          >
            열기 ↗
          </a>
        </div>

        <p className="text-xs text-slate-400">
          {uploader} 등록 · {reference.createdAt.slice(0, 10)}
          {reference.fileName && ` · 업로드 파일: ${reference.fileName}`}
        </p>

        {(proposal || project) && (
          <div className="flex flex-wrap gap-2 text-sm">
            {proposal && (
              <Link href={`/proposals/${proposal.id}`} className="rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-white dark:hover:bg-slate-800">
                제안서 · {proposal.title}
              </Link>
            )}
            {project && (
              <Link href={`/projects/${project.id}`} className="rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-white dark:hover:bg-slate-800">
                프로젝트 · {project.title}
              </Link>
            )}
          </div>
        )}

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <ReferenceEditForm reference={reference} topics={topics} />
        </div>
      </div>
    </main>
  );
}
