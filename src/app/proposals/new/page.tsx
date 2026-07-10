import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { listMembers } from "@/lib/repositories";
import { createProposalAction } from "@/app/actions/proposals";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import ProposalForm from "../ProposalForm";

export default async function NewProposalPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  let members;
  try {
    members = await listMembers();
  } catch (err) {
    return <DataErrorBox title="구성원 목록을 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="proposals" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">새 제안서</h2>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <ProposalForm
            members={members.filter((m) => m.active).map((m) => ({ id: m.id, name: m.name }))}
            action={createProposalAction}
            submitLabel="제안서 등록"
          />
        </div>
      </div>
    </main>
  );
}
