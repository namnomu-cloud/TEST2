"use client";

import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-lg rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 p-6">
        <h1 className="text-base font-bold text-red-800 dark:text-red-300 mb-2">오류가 발생했습니다 (전역 에러 경계)</h1>
        <pre className="text-xs text-red-700 dark:text-red-400 whitespace-pre-wrap break-all">
          {error.name}: {error.message}
          {error.stack ? `\n\n${error.stack}` : ""}
          {error.digest ? `\n\ndigest: ${error.digest}` : ""}
        </pre>
        <button
          onClick={() => reset()}
          className="mt-4 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-sm font-medium"
        >
          다시 시도
        </button>
      </div>
    </main>
  );
}
