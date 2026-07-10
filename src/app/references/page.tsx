import Link from "next/link";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { listMembers, listReferences } from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import ReferenceLibrary from "./ReferenceLibrary";

export default async function ReferencesPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");

  let references, members;
  try {
    [references, members] = await Promise.all([listReferences(), listMembers()]);
  } catch (err) {
    return <DataErrorBox title="레퍼런스를 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="references" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">레퍼런스</h2>
            <p className="text-xs text-slate-400 mt-1">
              제안서/프로젝트 작성 시 참고할만한 과거 자료를 주제별로 모아둔 자료실입니다.
            </p>
          </div>
          <Link
            href="/references/new"
            className="shrink-0 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 text-sm font-medium hover:opacity-90"
          >
            새 레퍼런스
          </Link>
        </div>

        <ReferenceLibrary references={references} members={members.map((m) => ({ id: m.id, name: m.name }))} />
      </div>
    </main>
  );
}
