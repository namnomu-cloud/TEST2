import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { BUILD_SHA } from "@/lib/build";
import AdminLoginForm from "./AdminLoginForm";

export default async function AdminLoginPage() {
  const isAdmin = await requireAdminSession();
  if (isAdmin) redirect("/admin");

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">관리자 로그인</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">구성원 계정 관리</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <AdminLoginForm />
        </div>
        <p className="text-center text-[10px] text-slate-300 dark:text-slate-700 mt-4">build: {BUILD_SHA}</p>
      </div>
    </main>
  );
}
