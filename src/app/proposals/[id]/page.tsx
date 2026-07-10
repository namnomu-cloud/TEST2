import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import {
  findProposalById,
  listMembers,
  listProposalAssignments,
  listReferences,
  listTasks,
} from "@/lib/repositories";
import { updateProposalAction } from "@/app/actions/proposals";
import { CONVERTIBLE_PROPOSAL_STATUSES } from "@/lib/constants";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import TaskPanel from "@/components/tasks/TaskPanel";
import ReferencePanel from "@/components/references/ReferencePanel";
import ProposalForm from "../ProposalForm";
import ProposalAssignments from "./ProposalAssignments";

export default async function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  const { id } = await params;

  let proposal, members, assignments, tasks, references;
  try {
    [proposal, members, assignments, tasks, references] = await Promise.all([
      findProposalById(id),
      listMembers(),
      listProposalAssignments(id),
      listTasks({ scope: "proposal", parentId: id }),
      listReferences({ proposalId: id }),
    ]);
  } catch (err) {
    return <DataErrorBox title="제안서를 불러오는 중 오류가 발생했습니다" error={err} />;
  }
  if (!proposal) notFound();

  const canConvert =
    (CONVERTIBLE_PROPOSAL_STATUSES as readonly string[]).includes(proposal.status) && !proposal.linkedProjectId;
  const activeMembers = members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name }));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="proposals" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{proposal.title}</h2>
          {proposal.linkedProjectId ? (
            <Link
              href={`/projects/${proposal.linkedProjectId}`}
              className="shrink-0 text-sm rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              연결된 프로젝트 보기 →
            </Link>
          ) : canConvert ? (
            <Link
              href={`/projects/new?fromProposal=${proposal.id}`}
              className="shrink-0 text-sm rounded-md bg-green-600 text-white px-3 py-1.5 font-medium hover:opacity-90"
            >
              프로젝트로 전환
            </Link>
          ) : null}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <ProposalForm
            members={activeMembers}
            initial={proposal}
            action={updateProposalAction.bind(null, proposal.id)}
            submitLabel="저장"
          />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">담당 분담</h3>
          <ProposalAssignments proposalId={proposal.id} assignments={assignments} members={activeMembers} />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">업무</h3>
          <TaskPanel scope="proposal" parentId={proposal.id} tasks={tasks} members={activeMembers} />
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">레퍼런스</h3>
          <ReferencePanel references={references} addHref={`/references/new?proposalId=${proposal.id}`} />
        </div>
      </div>
    </main>
  );
}
