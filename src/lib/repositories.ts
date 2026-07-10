import { randomUUID } from "crypto";
import {
  appendRow,
  deleteRowAt,
  readRows,
  readRowsWithIndex,
  toBool,
  toNullableStr,
  updateRowAt,
  type CellValue,
  type RowData,
} from "./sheets";
import type {
  Member,
  Project,
  ProjectMember,
  ProjectMemberRole,
  ProjectStatus,
  Proposal,
  ProposalAssignment,
  ProposalStatus,
  Reference,
  Settings,
  Task,
  TaskComment,
  TaskScope,
  TaskStatus,
} from "./types";

// ---------- Members ----------

function rowToMember(row: RowData): Member {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    passwordHash: String(row.passwordHash ?? ""),
    isAdmin: toBool(row.isAdmin),
    active: row.active === undefined || row.active === "" ? true : toBool(row.active),
    createdAt: String(row.createdAt ?? ""),
  };
}

function serializeMember(m: Member): Record<string, CellValue> {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    passwordHash: m.passwordHash,
    isAdmin: m.isAdmin ? "true" : "false",
    active: m.active ? "true" : "false",
    createdAt: m.createdAt,
  };
}

export async function listMembers(): Promise<Member[]> {
  const rows = await readRows("Members");
  return rows.map(rowToMember);
}

export async function findMemberById(id: string): Promise<Member | null> {
  const rows = await readRows("Members");
  const row = rows.find((r) => r.id === id);
  return row ? rowToMember(row) : null;
}

export async function findMemberByEmail(email: string): Promise<Member | null> {
  const rows = await readRows("Members");
  const row = rows.find((r) => String(r.email ?? "").toLowerCase() === email.toLowerCase());
  return row ? rowToMember(row) : null;
}

export async function createMember(data: {
  name: string;
  email: string;
  passwordHash: string;
  isAdmin: boolean;
}): Promise<Member> {
  const member: Member = {
    id: randomUUID(),
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    isAdmin: data.isAdmin,
    active: true,
    createdAt: new Date().toISOString(),
  };
  await appendRow("Members", serializeMember(member));
  return member;
}

export async function updateMember(
  id: string,
  data: Partial<Pick<Member, "name" | "isAdmin" | "active" | "passwordHash">>
): Promise<boolean> {
  const rows = await readRowsWithIndex("Members");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  const updated: Member = { ...rowToMember(row.data), ...data };
  await updateRowAt("Members", row.rowNumber, serializeMember(updated));
  return true;
}

// ---------- Proposals ----------

function rowToProposal(row: RowData): Proposal {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    client: String(row.client ?? ""),
    status: (row.status as ProposalStatus) ?? "준비중",
    dueDate: toNullableStr(row.dueDate),
    ownerId: toNullableStr(row.ownerId),
    driveLink: toNullableStr(row.driveLink),
    linkedProjectId: toNullableStr(row.linkedProjectId),
    description: toNullableStr(row.description),
    createdAt: String(row.createdAt ?? ""),
    updatedAt: String(row.updatedAt ?? ""),
  };
}

function serializeProposal(p: Proposal): Record<string, CellValue> {
  return {
    id: p.id,
    title: p.title,
    client: p.client,
    status: p.status,
    dueDate: p.dueDate ?? "",
    ownerId: p.ownerId ?? "",
    driveLink: p.driveLink ?? "",
    linkedProjectId: p.linkedProjectId ?? "",
    description: p.description ?? "",
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export async function listProposals(): Promise<Proposal[]> {
  const rows = await readRows("Proposals");
  return rows.map(rowToProposal).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findProposalById(id: string): Promise<Proposal | null> {
  const rows = await readRows("Proposals");
  const row = rows.find((r) => r.id === id);
  return row ? rowToProposal(row) : null;
}

export type ProposalInput = Omit<Proposal, "id" | "createdAt" | "updatedAt" | "linkedProjectId">;

export async function createProposal(data: ProposalInput): Promise<Proposal> {
  const now = new Date().toISOString();
  const proposal: Proposal = { id: randomUUID(), linkedProjectId: null, createdAt: now, updatedAt: now, ...data };
  await appendRow("Proposals", serializeProposal(proposal));
  return proposal;
}

export async function updateProposal(id: string, data: ProposalInput): Promise<boolean> {
  const rows = await readRowsWithIndex("Proposals");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  const updated: Proposal = { ...rowToProposal(row.data), ...data, updatedAt: new Date().toISOString() };
  await updateRowAt("Proposals", row.rowNumber, serializeProposal(updated));
  return true;
}

export async function linkProposalToProject(proposalId: string, projectId: string): Promise<void> {
  const rows = await readRowsWithIndex("Proposals");
  const row = rows.find((r) => r.data.id === proposalId);
  if (!row) return;
  const updated: Proposal = {
    ...rowToProposal(row.data),
    linkedProjectId: projectId,
    updatedAt: new Date().toISOString(),
  };
  await updateRowAt("Proposals", row.rowNumber, serializeProposal(updated));
}

// ---------- Proposal Assignments ----------

function rowToAssignment(row: RowData): ProposalAssignment {
  return {
    id: String(row.id),
    proposalId: String(row.proposalId ?? ""),
    memberId: String(row.memberId ?? ""),
    part: String(row.part ?? ""),
    note: toNullableStr(row.note),
    createdAt: String(row.createdAt ?? ""),
  };
}

function serializeAssignment(a: ProposalAssignment): Record<string, CellValue> {
  return {
    id: a.id,
    proposalId: a.proposalId,
    memberId: a.memberId,
    part: a.part,
    note: a.note ?? "",
    createdAt: a.createdAt,
  };
}

export async function listProposalAssignments(proposalId?: string): Promise<ProposalAssignment[]> {
  const rows = await readRows("ProposalAssignments");
  return rows.map(rowToAssignment).filter((a) => !proposalId || a.proposalId === proposalId);
}

export async function addProposalAssignment(data: {
  proposalId: string;
  memberId: string;
  part: string;
  note: string | null;
}): Promise<ProposalAssignment> {
  const assignment: ProposalAssignment = { id: randomUUID(), createdAt: new Date().toISOString(), ...data };
  await appendRow("ProposalAssignments", serializeAssignment(assignment));
  return assignment;
}

export async function removeProposalAssignment(id: string): Promise<boolean> {
  const rows = await readRowsWithIndex("ProposalAssignments");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  await deleteRowAt("ProposalAssignments", row.rowNumber);
  return true;
}

// ---------- Projects ----------

function rowToProject(row: RowData): Project {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    client: String(row.client ?? ""),
    status: (row.status as ProjectStatus) ?? "준비중",
    startDate: toNullableStr(row.startDate),
    endDate: toNullableStr(row.endDate),
    pmId: toNullableStr(row.pmId),
    sourceProposalId: toNullableStr(row.sourceProposalId),
    driveLink: toNullableStr(row.driveLink),
    description: toNullableStr(row.description),
    createdAt: String(row.createdAt ?? ""),
    updatedAt: String(row.updatedAt ?? ""),
  };
}

function serializeProject(p: Project): Record<string, CellValue> {
  return {
    id: p.id,
    title: p.title,
    client: p.client,
    status: p.status,
    startDate: p.startDate ?? "",
    endDate: p.endDate ?? "",
    pmId: p.pmId ?? "",
    sourceProposalId: p.sourceProposalId ?? "",
    driveLink: p.driveLink ?? "",
    description: p.description ?? "",
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export async function listProjects(): Promise<Project[]> {
  const rows = await readRows("Projects");
  return rows.map(rowToProject).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findProjectById(id: string): Promise<Project | null> {
  const rows = await readRows("Projects");
  const row = rows.find((r) => r.id === id);
  return row ? rowToProject(row) : null;
}

export type ProjectInput = Omit<Project, "id" | "createdAt" | "updatedAt">;

export async function createProject(data: ProjectInput): Promise<Project> {
  const now = new Date().toISOString();
  const project: Project = { id: randomUUID(), createdAt: now, updatedAt: now, ...data };
  await appendRow("Projects", serializeProject(project));
  if (project.sourceProposalId) {
    await linkProposalToProject(project.sourceProposalId, project.id);
  }
  return project;
}

export async function updateProject(id: string, data: ProjectInput): Promise<boolean> {
  const rows = await readRowsWithIndex("Projects");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  const updated: Project = { ...rowToProject(row.data), ...data, updatedAt: new Date().toISOString() };
  await updateRowAt("Projects", row.rowNumber, serializeProject(updated));
  return true;
}

// ---------- Project Members ----------

function rowToProjectMember(row: RowData): ProjectMember {
  return {
    id: String(row.id),
    projectId: String(row.projectId ?? ""),
    memberId: String(row.memberId ?? ""),
    role: (row.role as ProjectMemberRole) ?? "참여",
    topic: toNullableStr(row.topic),
    note: toNullableStr(row.note),
    createdAt: String(row.createdAt ?? ""),
  };
}

function serializeProjectMember(pm: ProjectMember): Record<string, CellValue> {
  return {
    id: pm.id,
    projectId: pm.projectId,
    memberId: pm.memberId,
    role: pm.role,
    topic: pm.topic ?? "",
    note: pm.note ?? "",
    createdAt: pm.createdAt,
  };
}

export async function listProjectMembers(projectId?: string): Promise<ProjectMember[]> {
  const rows = await readRows("ProjectMembers");
  return rows.map(rowToProjectMember).filter((m) => !projectId || m.projectId === projectId);
}

export async function addProjectMember(data: {
  projectId: string;
  memberId: string;
  role: ProjectMemberRole;
  topic: string | null;
  note: string | null;
}): Promise<ProjectMember> {
  const member: ProjectMember = { id: randomUUID(), createdAt: new Date().toISOString(), ...data };
  await appendRow("ProjectMembers", serializeProjectMember(member));
  return member;
}

export async function removeProjectMember(id: string): Promise<boolean> {
  const rows = await readRowsWithIndex("ProjectMembers");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  await deleteRowAt("ProjectMembers", row.rowNumber);
  return true;
}

// ---------- Tasks ----------

function rowToTask(row: RowData): Task {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    description: toNullableStr(row.description),
    status: (row.status as TaskStatus) ?? "할일",
    dueDate: toNullableStr(row.dueDate),
    assigneeId: toNullableStr(row.assigneeId),
    scope: (row.scope as TaskScope) ?? "personal",
    parentId: toNullableStr(row.parentId),
    createdBy: String(row.createdBy ?? ""),
    createdAt: String(row.createdAt ?? ""),
    updatedAt: String(row.updatedAt ?? ""),
  };
}

function serializeTask(t: Task): Record<string, CellValue> {
  return {
    id: t.id,
    title: t.title,
    description: t.description ?? "",
    status: t.status,
    dueDate: t.dueDate ?? "",
    assigneeId: t.assigneeId ?? "",
    scope: t.scope,
    parentId: t.parentId ?? "",
    createdBy: t.createdBy,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

export async function listTasks(filter?: { scope?: TaskScope; parentId?: string }): Promise<Task[]> {
  const rows = await readRows("Tasks");
  return rows
    .map(rowToTask)
    .filter((t) => !filter?.scope || t.scope === filter.scope)
    .filter((t) => !filter?.parentId || t.parentId === filter.parentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findTaskById(id: string): Promise<Task | null> {
  const rows = await readRows("Tasks");
  const row = rows.find((r) => r.id === id);
  return row ? rowToTask(row) : null;
}

export type TaskInput = {
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  assigneeId: string | null;
  scope: TaskScope;
  parentId: string | null;
};

export async function createTask(data: TaskInput & { createdBy: string }): Promise<Task> {
  const now = new Date().toISOString();
  const task: Task = { id: randomUUID(), createdAt: now, updatedAt: now, ...data };
  await appendRow("Tasks", serializeTask(task));
  return task;
}

export async function updateTask(id: string, data: TaskInput): Promise<boolean> {
  const rows = await readRowsWithIndex("Tasks");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  const updated: Task = { ...rowToTask(row.data), ...data, updatedAt: new Date().toISOString() };
  await updateRowAt("Tasks", row.rowNumber, serializeTask(updated));
  return true;
}

export async function deleteTask(id: string): Promise<boolean> {
  const rows = await readRowsWithIndex("Tasks");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  await deleteRowAt("Tasks", row.rowNumber);
  return true;
}

// ---------- Task Comments ----------

function rowToTaskComment(row: RowData): TaskComment {
  return {
    id: String(row.id),
    taskId: String(row.taskId ?? ""),
    memberId: String(row.memberId ?? ""),
    body: String(row.body ?? ""),
    createdAt: String(row.createdAt ?? ""),
  };
}

function serializeTaskComment(c: TaskComment): Record<string, CellValue> {
  return { id: c.id, taskId: c.taskId, memberId: c.memberId, body: c.body, createdAt: c.createdAt };
}

export async function listTaskComments(taskId: string): Promise<TaskComment[]> {
  const rows = await readRows("TaskComments");
  return rows
    .map(rowToTaskComment)
    .filter((c) => c.taskId === taskId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function addTaskComment(data: { taskId: string; memberId: string; body: string }): Promise<TaskComment> {
  const comment: TaskComment = { id: randomUUID(), createdAt: new Date().toISOString(), ...data };
  await appendRow("TaskComments", serializeTaskComment(comment));
  return comment;
}

// ---------- References ----------

function rowToReference(row: RowData): Reference {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    topic: String(row.topic ?? ""),
    client: toNullableStr(row.client),
    driveLink: String(row.driveLink ?? ""),
    fileName: toNullableStr(row.fileName),
    description: toNullableStr(row.description),
    proposalId: toNullableStr(row.proposalId),
    projectId: toNullableStr(row.projectId),
    uploadedBy: String(row.uploadedBy ?? ""),
    createdAt: String(row.createdAt ?? ""),
  };
}

function serializeReference(r: Reference): Record<string, CellValue> {
  return {
    id: r.id,
    title: r.title,
    topic: r.topic,
    client: r.client ?? "",
    driveLink: r.driveLink,
    fileName: r.fileName ?? "",
    description: r.description ?? "",
    proposalId: r.proposalId ?? "",
    projectId: r.projectId ?? "",
    uploadedBy: r.uploadedBy,
    createdAt: r.createdAt,
  };
}

export async function listReferences(filter?: { proposalId?: string; projectId?: string }): Promise<Reference[]> {
  const rows = await readRows("References");
  return rows
    .map(rowToReference)
    .filter((r) => !filter?.proposalId || r.proposalId === filter.proposalId)
    .filter((r) => !filter?.projectId || r.projectId === filter.projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findReferenceById(id: string): Promise<Reference | null> {
  const rows = await readRows("References");
  const row = rows.find((r) => r.id === id);
  return row ? rowToReference(row) : null;
}

export type ReferenceInput = Omit<Reference, "id" | "createdAt" | "uploadedBy">;

export async function createReference(data: ReferenceInput & { uploadedBy: string }): Promise<Reference> {
  const reference: Reference = { id: randomUUID(), createdAt: new Date().toISOString(), ...data };
  await appendRow("References", serializeReference(reference));
  return reference;
}

export async function updateReferenceMeta(
  id: string,
  data: { title: string; topic: string; client: string | null; description: string | null }
): Promise<boolean> {
  const rows = await readRowsWithIndex("References");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  const updated: Reference = { ...rowToReference(row.data), ...data };
  await updateRowAt("References", row.rowNumber, serializeReference(updated));
  return true;
}

export async function deleteReference(id: string): Promise<boolean> {
  const rows = await readRowsWithIndex("References");
  const row = rows.find((r) => r.data.id === id);
  if (!row) return false;
  await deleteRowAt("References", row.rowNumber);
  return true;
}

// ---------- Settings ----------

const SETTINGS_ROW_ID = "singleton";

export async function getSettings(): Promise<Settings> {
  const rows = await readRows("Settings");
  const row = rows.find((r) => r.id === SETTINGS_ROW_ID);
  if (!row) return { deptDriveUrl: null, deptSheetUrl: null, updatedAt: "" };
  return {
    deptDriveUrl: toNullableStr(row.deptDriveUrl),
    deptSheetUrl: toNullableStr(row.deptSheetUrl),
    updatedAt: String(row.updatedAt ?? ""),
  };
}

export async function updateSettings(data: { deptDriveUrl: string | null; deptSheetUrl: string | null }): Promise<Settings> {
  const rows = await readRowsWithIndex("Settings");
  const existing = rows.find((r) => r.data.id === SETTINGS_ROW_ID);
  const updatedAt = new Date().toISOString();
  const values: Record<string, CellValue> = {
    id: SETTINGS_ROW_ID,
    deptDriveUrl: data.deptDriveUrl ?? "",
    deptSheetUrl: data.deptSheetUrl ?? "",
    updatedAt,
  };
  if (existing) {
    await updateRowAt("Settings", existing.rowNumber, values);
  } else {
    await appendRow("Settings", values);
  }
  return { ...data, updatedAt };
}
