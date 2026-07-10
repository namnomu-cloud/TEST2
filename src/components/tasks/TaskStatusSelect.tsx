"use client";

import { useTransition } from "react";
import { setTaskStatusAction } from "@/app/actions/tasks";
import { TASK_STATUSES, TASK_STATUS_STYLES } from "@/lib/constants";
import type { TaskStatus } from "@/lib/types";

export default function TaskStatusSelect({ taskId, status }: { taskId: string; status: TaskStatus }) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={status}
      onChange={(e) => {
        const next = e.target.value as TaskStatus;
        startTransition(() => {
          void setTaskStatusAction(taskId, next);
        });
      }}
      disabled={pending}
      className={`text-xs rounded-full px-2 py-0.5 border-0 shrink-0 ${TASK_STATUS_STYLES[status]}`}
    >
      {TASK_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
