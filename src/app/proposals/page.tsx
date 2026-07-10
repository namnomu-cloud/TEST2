import Link from "next/link";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { listMembers, listProposals } from "@/lib/repositories";
import { PROPOSAL_STATUS_STYLES } from "@/lib/constants";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";

export default async function ProposalsListPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  let proposals, members;
  try {
    [proposals, members] = await Promise.all([listProposals(), listMembers()]);
  } catch (err) {
    return <DataErrorBox title="제안서 목록을 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  const memberName = (id: string | null) => members.find((m) => m.id === id)?.name ?? "-";

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="proposals" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">제안서</h2>
          <Link
            href="/proposals/new"
            className="rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 text-sm font-medium hover:opacity-90"
          >
            새 제안서
          </Link>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">제안서명</th>
                <th className="px-3 py-2 text-left">발주처</th>
                <th className="px-3 py-2 text-left">기획 총괄</th>
                <th className="px-3 py-2 text-left">마감일</th>
                <th className="px-3 py-2 text-left">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {proposals.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    등록된 제안서가 없습니다.
                  </td>
                </tr>
              )}
              {proposals.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                  <td className="px-3 py-2">
                    <Link href={`/proposals/${p.id}`} className="font-medium text-slate-800 dark:text-slate-200 hover:underline">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{p.client}</td>
                  <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{memberName(p.ownerId)}</td>
                  <td className="px-3 py-2 text-slate-500 dark:text-slate-400 tabular-nums">{p.dueDate ?? "-"}</td>
                  <td className="px-3 py-2">
                    <span className={`text-xs rounded-full px-2 py-0.5 ${PROPOSAL_STATUS_STYLES[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
