import Link from "next/link";
import { redirect } from "next/navigation";
import { getMemberSession } from "@/lib/auth";
import { BUILD_SHA } from "@/lib/build";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const session = await getMemberSession();
  if (session) redirect("/");

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">업무관리 도구</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            제안서 · 프로젝트 · 개인업무 관리
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <LoginForm />
        </div>
        <p className="text-center text-xs text-slate-400 dark:text-slate-600 mt-4">
          계정이 없으신가요? 관리자에게 등록을 요청하세요.
        </p>
        <div className="text-center mt-2">
          <Link href="/admin/login" className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            관리자 로그인
          </Link>
        </div>
        <p className="text-center text-[10px] text-slate-300 dark:text-slate-700 mt-2">build: {BUILD_SHA}</p>
      </div>
    </main>
  );
}
