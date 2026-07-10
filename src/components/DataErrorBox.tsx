import { BUILD_SHA } from "@/lib/build";

export default function DataErrorBox({ title, error }: { title: string; error: unknown }) {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="w-full max-w-lg rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 p-6">
        <h1 className="text-base font-bold text-red-800 dark:text-red-300 mb-2">{title}</h1>
        <pre className="text-xs text-red-700 dark:text-red-400 whitespace-pre-wrap break-all">{message}</pre>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">build: {BUILD_SHA}</p>
      </div>
    </main>
  );
}
