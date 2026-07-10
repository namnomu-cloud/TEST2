import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { listMembers } from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import CreateMemberForm from "./CreateMemberForm";
import MemberRow from "./MemberRow";
import AdminLogoutButton from "./AdminLogoutButton";

export default async function AdminPage() {
  const isAdmin = await requireAdminSession();
  if (!isAdmin) redirect("/admin/login");

  let members;
  try {
    members = await listMembers();
  } catch (err) {
    return <DataErrorBox title="구성원 목록을 불러오는 중 오류가 발생했습니다" error={err} />;
  }
  const sorted = [...members].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">구성원 관리</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">관리자</p>
          </div>
          <AdminLogoutButton />
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">구성원 등록</h2>
          <CreateMemberForm />
          <p className="text-xs text-slate-400 mt-2">
            등록 후 이메일과 초기 비밀번호를 본인에게 전달하면 <code>/login</code>에서 로그인할 수 있습니다.
            &quot;도구 관리자&quot;는 <code>/settings</code>에서 부서 공유 드라이브·시트 링크를 설정할 수 있습니다.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">이름</th>
                <th className="px-3 py-2 text-left">이메일</th>
                <th className="px-3 py-2 text-center">권한</th>
                <th className="px-3 py-2 text-center">상태</th>
                <th className="px-3 py-2 text-left">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    등록된 구성원이 없습니다. 위 양식으로 구성원을 추가하세요.
                  </td>
                </tr>
              )}
              {sorted.map((m) => (
                <MemberRow key={m.id} member={m} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
