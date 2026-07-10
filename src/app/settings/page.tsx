import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { getSettings } from "@/lib/repositories";
import DataErrorBox from "@/components/DataErrorBox";
import Nav from "@/components/Nav";
import SettingsForm from "./SettingsForm";

export default async function SettingsPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  if (!session.isAdmin) redirect("/");

  let settings;
  try {
    settings = await getSettings();
  } catch (err) {
    return <DataErrorBox title="설정을 불러오는 중 오류가 발생했습니다" error={err} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Nav active="settings" memberName={session.name} isAdmin={session.isAdmin} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">설정</h2>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <SettingsForm settings={settings} />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          레퍼런스 파일 업로드를 켜려면 서버 환경변수 <code>GOOGLE_DRIVE_FOLDER_ID</code>를 설정하세요.
          구성원 계정 추가/관리는 관리자(
          <a href="/admin/login" className="underline">
            /admin/login
          </a>
          )에서 처리합니다.
        </p>
      </div>
    </main>
  );
}
