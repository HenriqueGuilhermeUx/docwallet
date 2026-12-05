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


export interface WorkspaceExpense {
  id: string;
  workspaceId?: string | null;
  userId: string;
  documentId: string;
  source: string;
  status: 'submitted' | 'needs_review' | 'approved' | 'rejected';
  expenseDate?: string | null;
  amountCents?: number | null;
  currency: string;
  merchant?: string | null;
  category?: string | null;
  tripLabel?: string | null;
  costCenter?: string | null;
  purpose?: string | null;
  caption?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  documentName?: string | null;
  workspaceName?: string | null;
  employeeName?: string | null;
  employeeEmail?: string | null;
}

export interface WorkspaceExpenseSummary {
  count: number;
  totalCents: number;
  needsReview: number;
  submitted: number;
  approved: number;
  rejected: number;
}

export interface WorkspaceExpenseList {
  role: WorkspaceRole;
  summary: WorkspaceExpenseSummary;
  expenses: WorkspaceExpense[];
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


export const listWorkspaceExpenses = async (workspaceId: string): Promise<WorkspaceExpenseList> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/expenses`, { headers: headers() });
  return read<WorkspaceExpenseList>(response, 'Erro ao carregar despesas da empresa.');
};

export type ExpenseReportGroup = 'trip' | 'employee' | 'costCenter' | 'category';

export interface ExpenseReportAmounts {
  currency: string;
  receiptCount: number;
  missingAmountCount: number;
  needsReviewCount: number;
  submittedCount: number;
  approvedCount: number;
  rejectedCount: number;
  approvedCents: number;
  pendingCents: number;
  rejectedCents: number;
}

export interface WorkspaceExpenseReport {
  role: WorkspaceRole;
  groupBy: ExpenseReportGroup;
  start: string;
  end: string;
  dateBasis: string;
  totalsByCurrency: ExpenseReportAmounts[];
  groups: Array<ExpenseReportAmounts & { groupKey: string; label: string }>;
}

export const getWorkspaceExpenseReport = async (
  workspaceId: string,
  filters: { start: string; end: string; groupBy: ExpenseReportGroup },
  signal?: AbortSignal,
): Promise<WorkspaceExpenseReport> => {
  const query = new URLSearchParams(filters);
  const response = await fetch(
    `${api()}/api/workspaces/${encodeURIComponent(workspaceId)}/expenses/report?${query}`,
    { headers: headers(), signal, cache: 'no-store' },
  );
  if (response.status === 404 || response.status === 405) {
    throw new Error('Relatórios ainda não disponíveis para esta empresa. As despesas recebidas continuam acessíveis abaixo.');
  }
  const data = await read<WorkspaceExpenseReport>(response, 'Erro ao gerar relatório.');
  if (!Array.isArray(data.groups) || !Array.isArray(data.totalsByCurrency)) {
    throw new Error('Resposta de relatório inválida. Tente novamente.');
  }
  return data;
};

export interface ExpenseDuplicateReceipt {
  expenseId: string;
  documentId: string;
  employeeId: string;
  documentName: string;
  amountCents: number | null;
  currency: string;
  status: WorkspaceExpense['status'];
  createdAt: string;
}

export interface ExpenseDuplicateReport {
  groups: Array<{ reason: string; matchCount: number; receipts: ExpenseDuplicateReceipt[] }>;
  hasMore: boolean;
  matchType: string;
  reviewRequired: boolean;
}

export const getWorkspaceExpenseDuplicates = async (
  workspaceId: string, signal?: AbortSignal,
): Promise<ExpenseDuplicateReport> => {
  const response = await fetch(
    `${api()}/api/workspaces/${encodeURIComponent(workspaceId)}/expenses/duplicates`,
    { headers: headers(), signal, cache: 'no-store' },
  );
  if (response.status === 404 || response.status === 405) {
    throw new Error('Consulta de duplicidades indisponível. As despesas continuam acessíveis.');
  }
  const data = await read<ExpenseDuplicateReport>(response, 'Erro ao consultar possíveis duplicidades.');
  if (!Array.isArray(data.groups) || data.groups.some(group => !Array.isArray(group.receipts))) {
    throw new Error('Resposta inválida. Tente novamente.');
  }
  return data;
};

export interface ExpensePolicyLimit {
  category: string;
  currency: string;
  maxReceiptCents: number;
  updatedAt?: string | null;
}

export interface ExpensePolicyFinding {
  expenseId: string;
  documentName: string;
  category: string;
  currency: string;
  amountCents: number | null;
  maxReceiptCents: number;
  status: WorkspaceExpense['status'];
  reason: 'missing_amount' | 'over_limit';
}

export interface ExpensePolicyReview {
  mode: 'advisory';
  policyBasis: 'current';
  hasMore: boolean;
  findings: ExpensePolicyFinding[];
}

const expensePolicyBase = (workspaceId: string) =>
  `${api()}/api/workspaces/${encodeURIComponent(workspaceId)}/expenses`;

export const getWorkspaceExpensePolicies = async (workspaceId: string, signal?: AbortSignal) => {
  const response = await fetch(expensePolicyBase(workspaceId) + '/policies', {
    headers: headers(), signal, cache: 'no-store',
  });
  if (response.status === 404 || response.status === 405) {
    throw new Error('Políticas ainda indisponíveis para esta empresa.');
  }
  const data = await read<{ limits: ExpensePolicyLimit[] }>(response, 'Erro ao consultar políticas.');
  if (!Array.isArray(data.limits)) throw new Error('Resposta de políticas inválida.');
  return data.limits;
};

export const getWorkspaceExpenseCompliance = async (workspaceId: string, signal?: AbortSignal) => {
  const response = await fetch(expensePolicyBase(workspaceId) + '/compliance', {
    headers: headers(), signal, cache: 'no-store',
  });
  const data = await read<ExpensePolicyReview>(response, 'Erro ao consultar conformidade.');
  if (!Array.isArray(data.findings)) throw new Error('Resposta de conformidade inválida.');
  return data;
};

export const setWorkspaceExpensePolicy = async (
  workspaceId: string, category: string, currency: string, maxReceiptCents: number | null,
) => {
  const response = await fetch(expensePolicyBase(workspaceId) + '/policies/' +
    encodeURIComponent(category) + '/' + encodeURIComponent(currency), {
    method: 'PUT', headers: headers(true), body: JSON.stringify({ maxReceiptCents }),
  });
  return read<{ success: boolean }>(response, 'Erro ao salvar política.');
};

export interface TripBudgetInput {
  tripLabel: string;
  currency: string;
  start: string;
  end: string;
  budgetCents: number | null;
}
export interface TripBudget extends Omit<TripBudgetInput, 'budgetCents'> {
  budgetCents: number;
  receiptCount: number;
  approvedCents: number;
  pendingCents: number;
  rejectedCents: number;
  committedCents: number;
  remainingKnownCents: number;
  missingAmountCount: number;
  overBudget: boolean;
  incomplete: boolean;
}
export interface TripBudgetReport {
  mode: 'advisory';
  dateBasis: string;
  matchBasis: string;
  hasMore: boolean;
  budgets: TripBudget[];
}
export const getWorkspaceTripBudgets = async (workspaceId: string, signal?: AbortSignal) => {
  const response = await fetch(expensePolicyBase(workspaceId) + '/trip-budgets', {
    headers: headers(), signal, cache: 'no-store',
  });
  if (response.status === 404 || response.status === 405) {
    throw new Error('Orçamentos ainda indisponíveis para esta empresa.');
  }
  const data = await read<TripBudgetReport>(response, 'Erro ao consultar orçamentos.');
  if (!Array.isArray(data.budgets)) throw new Error('Resposta de orçamento inválida.');
  return data;
};
export const setWorkspaceTripBudget = async (workspaceId: string, input: TripBudgetInput) => {
  const response = await fetch(expensePolicyBase(workspaceId) + '/trip-budgets', {
    method: 'PUT', headers: headers(true), body: JSON.stringify(input),
  });
  return read<{ success: boolean }>(response, 'Erro ao salvar orçamento.');
};

export const updateWorkspaceExpense = async (
  workspaceId: string,
  expenseId: string,
  patch: Partial<Pick<WorkspaceExpense, 'status' | 'merchant' | 'category' | 'tripLabel' | 'costCenter' | 'purpose' | 'expenseDate' | 'amountCents'>>,
): Promise<WorkspaceExpense> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/expenses/${expenseId}`, {
    method: 'PATCH',
    headers: headers(true),
    body: JSON.stringify(patch),
  });
  const data = await read<{ expense: WorkspaceExpense }>(response, 'Erro ao revisar despesa.');
  return data.expense;
};


// Pede à API um link temporário (só este arquivo). A sessão não vai na URL.
export const workspaceDocumentDownloadUrl = async (workspaceId: string, documentId: string): Promise<string> => {
  const response = await fetch(`${api()}/api/workspaces/${workspaceId}/documents/${documentId}/download-link`, {
    method: 'POST',
    headers: headers(),
  });
  const data = await read<{ url: string }>(response, 'Erro ao gerar link do arquivo.');
  return /^https?:\/\//i.test(data.url) ? data.url : `${api()}${data.url}`;
};
