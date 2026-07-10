export type Member = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  isAdmin: boolean;
  active: boolean;
  createdAt: string;
};

export const PROPOSAL_STATUSES = ["준비중", "제출완료", "수주", "탈락", "보류"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export type Proposal = {
  id: string;
  title: string;
  client: string;
  status: ProposalStatus;
  dueDate: string | null;
  ownerId: string | null;
  driveLink: string | null;
  linkedProjectId: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProposalAssignment = {
  id: string;
  proposalId: string;
  memberId: string;
  part: string;
  note: string | null;
  createdAt: string;
};

export const PROJECT_STATUSES = ["준비중", "진행중", "완료", "중단"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type Project = {
  id: string;
  title: string;
  client: string;
  status: ProjectStatus;
  startDate: string | null;
  endDate: string | null;
  pmId: string | null;
  sourceProposalId: string | null;
  driveLink: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export const PROJECT_MEMBER_ROLES = ["PM", "PL", "참여"] as const;
export type ProjectMemberRole = (typeof PROJECT_MEMBER_ROLES)[number];

export type ProjectMember = {
  id: string;
  projectId: string;
  memberId: string;
  role: ProjectMemberRole;
  topic: string | null;
  note: string | null;
  createdAt: string;
};

export const TASK_STATUSES = ["할일", "진행중", "완료"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_SCOPES = ["personal", "proposal", "project"] as const;
export type TaskScope = (typeof TASK_SCOPES)[number];

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  assigneeId: string | null;
  scope: TaskScope;
  parentId: string | null; // proposalId or projectId when scope is not "personal"
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type TaskComment = {
  id: string;
  taskId: string;
  memberId: string;
  body: string;
  createdAt: string;
};

export type Reference = {
  id: string;
  title: string;
  topic: string;
  client: string | null;
  driveLink: string;
  fileName: string | null;
  description: string | null;
  proposalId: string | null;
  projectId: string | null;
  uploadedBy: string;
  createdAt: string;
};

export type Settings = {
  deptDriveUrl: string | null;
  deptSheetUrl: string | null;
  updatedAt: string;
};
