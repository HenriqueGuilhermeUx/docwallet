import { requireApiUrl } from './apiBase';
import { readSession, handleAuthFailure, authExpiredMessage } from './backendSession';

const api = () => requireApiUrl();

const headers = (json = false) => {
  const token = readSession();
  if (!token) throw new Error(authExpiredMessage);
  const key = 'Author' + 'ization';
  const out: Record<string, string> = { [key]: `Bearer ${token}` };
  if (json) out['Content-Type'] = 'application/json';
  return out;
};

const read = async <T>(response: Response, fallback: string): Promise<T> => {
  const text = await response.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text };
  }
  if (response.status === 401) throw new Error(handleAuthFailure(401));
  if (response.status === 403) throw new Error(data.error || handleAuthFailure(403));
  if (!response.ok || data.success === false) throw new Error(data.error || fallback);
  return data as T;
};

export type WorkspaceRole = 'owner' | 'admin' | 'manager' | 'member';

export interface Workspace {
  id: string;
  name: string;
  ownerUserId: string;
  role: WorkspaceRole;
  createdAt?: string | null;
}

export interface WorkspaceMember {
  userId: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  status: string;
  createdAt?: string | null;
}

export interface WorkspaceProject {
  id: string;
  name: string;
  code?: string | null;
  status: string;
}

export interface WorkspaceDocument {
  id: string;
  name: string;
  type?: string;
  intelligenceType?: string | null;
  category?: string;
  fileType?: string;
  fileSize?: number;
  fileHash?: string;
  createdAt?: string;
  summary?: string | null;
  personName?: string | null;
  personRef?: string | null;
  clientName?: string | null;
  missionLabel?: string | null;
  contextConfidence?: string | null;
  contextStatus?: string;
  uploader: { userId: string; name: string; email: string };
  project?: { id: string; name: string; code?: string | null } | null;
  downloadUrl?: string;
}

export interface WorkspaceDashboard {
  role: WorkspaceRole;
  metrics: {
    members: number;
    projects: number;
    documents: number;
    documents7d: number;
    needsContext: number;
  };
  byMember: Array<{
    userId: string;
    name: string;
    email: string;
    role: WorkspaceRole;
    documents: number;
    needsReview: number;
  }>;
  byProject: Array<{
    projectId: string;
    name: string;
    code?: string | null;
    documents: number;
    needsReview: number;
  }>;
}

export interface ContextSuggestion {
  personName?: string | null;
  personRef?: string | null;
  projectId?: string | null;
  projectName?: string | null;
  missionLabel?: string | null;
  confidence: number;
  requiresConfirmation: boolean;
}

export const listWorkspaces = async (): Promise<Workspace[]> => {
  const response = await fetch(`${api()}/api/workspaces`, { headers: headers() });
  const data = await read<{ workspaces: Workspace[] }>(response, 'Erro ao carregar empresas.');
  return data.workspaces || [];
};

export const createWorkspace = async (name: string): Promise<Workspace> => {
  const response = await fetch(`${api()}/api/workspaces`, {
    method: 'POST',
    headers: headers(true),
    body: JSON.stringify({ name }),
  });
  const data = await read<{ workspace: Workspace }>(response, 'Erro ao criar empresa.');
  return data.workspace;
};

export const listWorkspaceMembers = async (workspaceId: string): Promise<WorkspaceMember[]> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/members`, { headers: headers() });
  const data = await read<{ members: WorkspaceMember[] }>(response, 'Erro ao carregar equipe.');
  return data.members || [];
};

export const addWorkspaceMember = async (
  workspaceId: string,
  email: string,
  role: Exclude<WorkspaceRole, 'owner'>,
): Promise<void> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/members`, {
    method: 'POST',
    headers: headers(true),
    body: JSON.stringify({ email, role }),
  });
  await read(response, 'Erro ao adicionar usuário.');
};

export const listWorkspaceProjects = async (workspaceId: string): Promise<WorkspaceProject[]> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/projects`, { headers: headers() });
  const data = await read<{ projects: WorkspaceProject[] }>(response, 'Erro ao carregar projetos.');
  return data.projects || [];
};

export const createWorkspaceProject = async (workspaceId: string, name: string, code?: string): Promise<WorkspaceProject> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/projects`, {
    method: 'POST',
    headers: headers(true),
    body: JSON.stringify({ name, code }),
  });
  const data = await read<{ project: WorkspaceProject }>(response, 'Erro ao criar projeto.');
  return data.project;
};

export const listWorkspaceDocuments = async (workspaceId: string): Promise<WorkspaceDocument[]> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/documents`, { headers: headers() });
  const data = await read<{ documents: WorkspaceDocument[] }>(response, 'Erro ao carregar documentos da empresa.');
  return data.documents || [];
};

export const linkWorkspaceDocument = async (
  workspaceId: string,
  documentId: string,
  context: Record<string, unknown> = {},
): Promise<void> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/documents/${documentId}`, {
    method: 'POST',
    headers: headers(true),
    body: JSON.stringify(context),
  });
  await read(response, 'Erro ao enviar documento para a empresa.');
};

export const suggestWorkspaceDocumentContext = async (
  workspaceId: string,
  documentId: string,
): Promise<ContextSuggestion> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/documents/${documentId}/suggest-context`, {
    headers: headers(),
  });
  const data = await read<{ suggestion: ContextSuggestion }>(response, 'Erro ao sugerir contexto.');
  return data.suggestion;
};

export const confirmWorkspaceDocumentContext = async (
  workspaceId: string,
  documentId: string,
  context: {
    personName?: string;
    personRef?: string;
    clientName?: string;
    projectId?: string;
    missionLabel?: string;
    contextConfidence?: string;
  },
): Promise<void> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/documents/${documentId}/context`, {
    method: 'PATCH',
    headers: headers(true),
    body: JSON.stringify(context),
  });
  await read(response, 'Erro ao confirmar contexto.');
};

export const getWorkspaceDashboard = async (workspaceId: string): Promise<WorkspaceDashboard> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/dashboard`, { headers: headers() });
  return read<WorkspaceDashboard>(response, 'Erro ao carregar painel do gestor.');
};

export const workspaceDocumentDownloadUrl = (workspaceId: string, documentId: string) => {
  const session = encodeURIComponent(readSession() || '');
  return `${api()}/api/workspaces/${workspaceId}/documents/${documentId}/download?s=${session}`;
};
