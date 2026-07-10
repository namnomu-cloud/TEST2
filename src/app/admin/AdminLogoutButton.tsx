"use client";

import { useTransition } from "react";
import { logoutAdminAction } from "@/app/actions/auth";

export default function AdminLogoutButton() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      onClick={() => startTransition(() => logoutAdminAction())}
      disabled={pending}
      className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
    >
      로그아웃
    </button>
  );
}
