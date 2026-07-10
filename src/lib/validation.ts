import { z } from "zod";
import {
  PROJECT_MEMBER_ROLES,
  PROJECT_STATUSES,
  PROPOSAL_STATUSES,
  TASK_SCOPES,
  TASK_STATUSES,
} from "./types";

export const memberLoginSchema = z.object({
  email: z.string().trim().email("올바른 이메일을 입력하세요"),
  password: z.string().min(1, "비밀번호를 입력하세요"),
});

export const memberCreateSchema = z.object({
  name: z.string().trim().min(1, "이름을 입력하세요"),
  email: z.string().trim().email("올바른 이메일을 입력하세요"),
  password: z.string().min(4, "비밀번호는 4자 이상이어야 합니다"),
  isAdmin: z.coerce.boolean().optional().default(false),
});

export const proposalSchema = z.object({
  title: z.string().trim().min(1, "제안서명을 입력하세요"),
  client: z.string().trim().min(1, "발주처를 입력하세요"),
  status: z.enum(PROPOSAL_STATUSES as unknown as [string, ...string[]]),
  dueDate: z.string().trim().optional().nullable(),
  ownerId: z.string().trim().optional().nullable(),
  driveLink: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
});

export const proposalAssignmentSchema = z.object({
  memberId: z.string().trim().min(1, "담당자를 선택하세요"),
  part: z.string().trim().min(1, "담당 파트를 입력하세요"),
  note: z.string().trim().optional().nullable(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, "프로젝트명을 입력하세요"),
  client: z.string().trim().min(1, "발주처를 입력하세요"),
  status: z.enum(PROJECT_STATUSES as unknown as [string, ...string[]]),
  startDate: z.string().trim().optional().nullable(),
  endDate: z.string().trim().optional().nullable(),
  pmId: z.string().trim().optional().nullable(),
  sourceProposalId: z.string().trim().optional().nullable(),
  driveLink: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
});

export const projectMemberSchema = z.object({
  memberId: z.string().trim().min(1, "구성원을 선택하세요"),
  role: z.enum(PROJECT_MEMBER_ROLES as unknown as [string, ...string[]]),
  topic: z.string().trim().optional().nullable(),
  note: z.string().trim().optional().nullable(),
});

export const taskSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요"),
  description: z.string().trim().optional().nullable(),
  status: z.enum(TASK_STATUSES as unknown as [string, ...string[]]),
  dueDate: z.string().trim().optional().nullable(),
  assigneeId: z.string().trim().optional().nullable(),
  scope: z.enum(TASK_SCOPES as unknown as [string, ...string[]]),
  parentId: z.string().trim().optional().nullable(),
});

export const taskCommentSchema = z.object({
  body: z.string().trim().min(1, "내용을 입력하세요"),
});

export const referenceMetaSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요"),
  topic: z.string().trim().min(1, "주제를 입력하세요"),
  client: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
  proposalId: z.string().trim().optional().nullable(),
  projectId: z.string().trim().optional().nullable(),
});

export const referenceLinkSchema = referenceMetaSchema.extend({
  driveLink: z.string().trim().min(1, "구글드라이브 링크를 입력하세요"),
});

export const settingsSchema = z.object({
  deptDriveUrl: z.string().trim().optional().nullable(),
  deptSheetUrl: z.string().trim().optional().nullable(),
});
