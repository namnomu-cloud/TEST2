import {
  PROJECT_MEMBER_ROLES,
  PROJECT_STATUSES,
  PROPOSAL_STATUSES,
  TASK_STATUSES,
  type ProjectStatus,
  type ProposalStatus,
  type TaskStatus,
} from "./types";

export { PROJECT_MEMBER_ROLES, PROJECT_STATUSES, PROPOSAL_STATUSES, TASK_STATUSES };

export const PROPOSAL_STATUS_STYLES: Record<ProposalStatus, string> = {
  준비중: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  제출완료: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  수주: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  탈락: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  보류: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  준비중: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  진행중: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  완료: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  중단: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
  할일: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  진행중: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  완료: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
};

// 제안서에서 프로젝트로 전환 가능한 상태 (수주가 확정된 경우만).
export const CONVERTIBLE_PROPOSAL_STATUSES = ["수주"] as const;
