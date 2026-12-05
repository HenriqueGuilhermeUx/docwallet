import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  FolderKanban,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';
import { BackendUser } from '../lib/backendSession';
import { ExpenseReportPanel } from './ExpenseReportPanel';
import { ExpenseDuplicatePanel } from './ExpenseDuplicatePanel';
import { ExpensePolicyPanel } from './ExpensePolicyPanel';
import { ExpenseTripBudgetPanel } from './ExpenseTripBudgetPanel';
import { Document } from '../types/document';
import {
  addWorkspaceMember,
  confirmWorkspaceDocumentContext,
  createWorkspace,
  createWorkspaceProject,
  getWorkspaceDashboard,
  linkWorkspaceDocument,
  listWorkspaceDocuments,
  listWorkspaceExpenses,
  listWorkspaceMembers,
  listWorkspaceProjects,
  listWorkspaces,
  suggestWorkspaceDocumentContext,
  updateWorkspaceExpense,
  workspaceDocumentDownloadUrl,
  Workspace,
  WorkspaceDashboard,
  WorkspaceDocument,
  WorkspaceExpense,
  WorkspaceExpenseSummary,
  WorkspaceMember,
  WorkspaceProject,
  WorkspaceRole,
} from '../lib/workspaces';

interface Props {
  user?: BackendUser | null;
  documents: Document[];
  onLogin: () => void;
}

type Tab = 'overview' | 'expenses' | 'documents' | 'team' | 'projects';

const roleLabel: Record<WorkspaceRole, string> = {
  owner: 'Proprietário',
  admin: 'Administrador',
  manager: 'Gestor',
  member: 'Membro',
};

export function TeamWorkspacePage({ user, documents, onLogin }: Props) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [dashboard, setDashboard] = useState<WorkspaceDashboard | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [workspaceDocs, setWorkspaceDocs] = useState<WorkspaceDocument[]>([]);
  const [expenses, setExpenses] = useState<WorkspaceExpense[]>([]);
  const [expenseSummary, setExpenseSummary] = useState<WorkspaceExpenseSummary>({
    count: 0,
    totalCents: 0,
    needsReview: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
  });
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [workspaceName, setWorkspaceName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<Exclude<WorkspaceRole, 'owner'>>('member');
  const [projectName, setProjectName] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [personalDocumentId, setPersonalDocumentId] = useState('');

  const [contextDocId, setContextDocId] = useState('');
  const [contextPerson, setContextPerson] = useState('');
  const [contextPersonRef, setContextPersonRef] = useState('');
  const [contextClient, setContextClient] = useState('');
  const [contextProjectId, setContextProjectId] = useState('');
  const [contextMission, setContextMission] = useState('');
  const [contextConfidence, setContextConfidence] = useState('');

  const selected = useMemo(
    () => workspaces.find((item) => item.id === selectedId) || workspaces[0] || null,
    [workspaces, selectedId],
  );

  const canManageTeam = selected?.role === 'owner' || selected?.role === 'admin';
  const canManageProjects = canManageTeam || selected?.role === 'manager';
  const canReviewExpenses = canManageProjects;

  const money = (cents?: number | null) => {
    if (cents == null) return 'Valor a revisar';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
  };

  const expenseStatusLabel = (status: WorkspaceExpense['status']) => {
    if (status === 'approved') return 'Aprovada';
    if (status === 'rejected') return 'Rejeitada';
    if (status === 'needs_review') return 'Revisar';
    return 'Enviada';
  };

  const expenseStatusClass = (status: WorkspaceExpense['status']) => {
    if (status === 'approved') return 'bg-emerald-50 text-emerald-700';
    if (status === 'rejected') return 'bg-red-50 text-red-700';
    if (status === 'needs_review') return 'bg-amber-50 text-amber-700';
    return 'bg-indigo-50 text-indigo-700';
  };

  const loadWorkspaces = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const list = await listWorkspaces();
      setWorkspaces(list);
      if (!selectedId && list[0]) setSelectedId(list[0].id);
    } catch (err: any) {
      setError(err?.message || 'Erro ao carregar empresas.');
    } finally {
      setLoading(false);
    }
  };

  const loadWorkspace = async (workspaceId: string) => {
    setLoading(true);
    setError('');
    try {
      const [nextDashboard, nextMembers, nextProjects, nextDocs, nextExpenses] = await Promise.all([
        getWorkspaceDashboard(workspaceId),
        listWorkspaceMembers(workspaceId),
        listWorkspaceProjects(workspaceId),
        listWorkspaceDocuments(workspaceId),
        listWorkspaceExpenses(workspaceId).catch(() => ({
          role: 'member' as WorkspaceRole,
          summary: { count: 0, totalCents: 0, needsReview: 0, submitted: 0, approved: 0, rejected: 0 },
          expenses: [],
        })),
      ]);
      setDashboard(nextDashboard);
      setMembers(nextMembers);
      setProjects(nextProjects);
      setWorkspaceDocs(nextDocs);
      setExpenses(nextExpenses.expenses);
      setExpenseSummary(nextExpenses.summary);
    } catch (err: any) {
      setError(err?.message || 'Erro ao carregar workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadWorkspaces().catch(() => undefined);
  }, [user?.id]);

  useEffect(() => {
    if (selected?.id) loadWorkspace(selected.id).catch(() => undefined);
  }, [selected?.id]);

  const refresh = async () => {
    if (!selected) return;
    await loadWorkspace(selected.id);
  };

  const handleCreateWorkspace = async () => {
    if (!workspaceName.trim()) return;
    setWorking(true);
    setError('');
    try {
      const created = await createWorkspace(workspaceName.trim());
      setWorkspaceName('');
      setNotice('Empresa criada. Agora adicione equipe, projetos e documentos.');
      await loadWorkspaces();
      setSelectedId(created.id);
    } catch (err: any) {
      setError(err?.message || 'Erro ao criar empresa.');
    } finally {
      setWorking(false);
    }
  };

  const handleAddMember = async () => {
    if (!selected || !memberEmail.trim()) return;
    setWorking(true);
    setError('');
    try {
      await addWorkspaceMember(selected.id, memberEmail.trim(), memberRole);
      setMemberEmail('');
      setNotice('Usuário adicionado à equipe.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Erro ao adicionar usuário.');
    } finally {
      setWorking(false);
    }
  };

  const handleCreateProject = async () => {
    if (!selected || !projectName.trim()) return;
    setWorking(true);
    setError('');
    try {
      await createWorkspaceProject(selected.id, projectName.trim(), projectCode.trim() || undefined);
      setProjectName('');
      setProjectCode('');
      setNotice('Projeto / missão criado.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Erro ao criar projeto.');
    } finally {
      setWorking(false);
    }
  };

  const handleLinkDocument = async () => {
    if (!selected || !personalDocumentId) return;
    setWorking(true);
    setError('');
    try {
      await linkWorkspaceDocument(selected.id, personalDocumentId);
      setPersonalDocumentId('');
      setNotice('Documento enviado para a empresa. Revise o vínculo sugerido pela Intelligence.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Erro ao vincular documento.');
    } finally {
      setWorking(false);
    }
  };

  const openWorkspaceFile = async (workspaceId: string, documentId: string) => {
    setError('');
    try {
      window.location.href = await workspaceDocumentDownloadUrl(workspaceId, documentId);
    } catch (err: any) {
      setError(err?.message || 'Erro ao abrir o arquivo.');
    }
  };

  const openContext = async (doc: WorkspaceDocument) => {
    if (!selected) return;
    setWorking(true);
    setError('');
    try {
      const suggestion = await suggestWorkspaceDocumentContext(selected.id, doc.id);
      setContextDocId(doc.id);
      setContextPerson(suggestion.personName || doc.personName || '');
      setContextPersonRef(suggestion.personRef || doc.personRef || '');
      setContextClient(doc.clientName || '');
      setContextProjectId(suggestion.projectId || doc.project?.id || '');
      setContextMission(doc.missionLabel || '');
      setContextConfidence(String(suggestion.confidence || ''));
    } catch (err: any) {
      setError(err?.message || 'Erro ao sugerir vínculo.');
    } finally {
      setWorking(false);
    }
  };

  const confirmContext = async () => {
    if (!selected || !contextDocId) return;
    setWorking(true);
    setError('');
    try {
      await confirmWorkspaceDocumentContext(selected.id, contextDocId, {
        personName: contextPerson,
        personRef: contextPersonRef,
        clientName: contextClient,
        projectId: contextProjectId,
        missionLabel: contextMission,
        contextConfidence,
      });
      setContextDocId('');
      setNotice('Contexto confirmado.');
      await refresh();
    } catch (err: any) {
      setError(err?.message || 'Erro ao confirmar contexto.');
    } finally {
      setWorking(false);
    }
  };

  const reviewExpense = async (expenseId: string, status: 'approved' | 'rejected') => {
    if (!selected || !canReviewExpenses) return;
    setWorking(true);
    setError('');
    try {
      await updateWorkspaceExpense(selected.id, expenseId, { status });
      setNotice(status === 'approved' ? 'Despesa aprovada.' : 'Despesa rejeitada.');
      await loadWorkspace(selected.id);
    } catch (err: any) {
      setError(err?.message || 'Erro ao revisar despesa.');
    } finally {
      setWorking(false);
    }
  };

  if (!user) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-10">
        <section className="rounded-[2rem] bg-slate-950 text-white p-8 lg:p-12 text-center">
          <Users className="mx-auto text-indigo-300" size={48} />
          <h1 className="text-3xl lg:text-5xl font-black mt-4">Equipe e visão do gestor</h1>
          <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
            Funcionários enviam documentos. O DocWallet organiza por pessoa, cliente, projeto ou missão e o gestor acompanha tudo em uma visão única.
          </p>
          <button onClick={onLogin} className="mt-7 px-7 py-3 bg-white text-slate-950 rounded-xl font-bold">Entrar para usar</button>
        </section>
      </main>
    );
  }

  if (!loading && workspaces.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <section className="bg-white border border-slate-200 rounded-[2rem] p-7 sm:p-10">
          <Building2 className="text-indigo-600" size={36} />
          <h1 className="text-3xl font-black text-slate-950 mt-4">Crie o espaço da sua empresa</h1>
          <p className="text-slate-600 mt-3">
            Sua conta pessoal continua intacta. O workspace cria uma área compartilhada separada para equipe, projetos e visão do gestor.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <input
              value={workspaceName}
              onChange={(event) => setWorkspaceName(event.target.value)}
              placeholder="Ex.: Imobiliária Horizonte"
              className="flex-1 border border-slate-200 rounded-xl px-4 py-3"
            />
            <button onClick={handleCreateWorkspace} disabled={working || !workspaceName.trim()} className="px-5 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50">
              {working ? 'Criando...' : 'Criar empresa'}
            </button>
          </div>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-5">
      <section className="rounded-[2rem] bg-slate-950 text-white p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 text-indigo-200 text-sm font-bold"><Users size={17} /> EQUIPE E OPERAÇÃO</div>
            <h1 className="text-3xl lg:text-4xl font-black mt-2">{selected?.name || 'Empresa'}</h1>
            <p className="text-slate-300 mt-2">Documentos por funcionário, pessoa, cliente, projeto e missão — com visão consolidada para o gestor.</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {workspaces.length > 1 && (
              <select value={selected?.id || ''} onChange={(event) => setSelectedId(event.target.value)} className="bg-white text-slate-950 rounded-xl px-3 py-2 text-sm font-bold">
                {workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}
              </select>
            )}
            <button onClick={refresh} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-sm font-bold">
              <RefreshCw size={16} /> Atualizar
            </button>
          </div>
        </div>
      </section>

      {error && <div className="rounded-2xl bg-red-50 border border-red-100 text-red-700 p-4 text-sm">{error}</div>}
      {notice && <div className="rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 text-sm">{notice}</div>}

      <nav className="flex gap-2 overflow-x-auto">
        {([
          ['overview', 'Visão geral'],
          ['expenses', 'Despesas'],
          ['documents', 'Documentos'],
          ['team', 'Usuários'],
          ['projects', 'Projetos / missões'],
        ] as Array<[Tab, string]>).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold ${tab === key ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
            {label}
          </button>
        ))}
      </nav>

      {loading && (
        <div className="py-16 flex items-center justify-center text-slate-500">
          <Loader2 className="animate-spin mr-2" size={20} /> Carregando operação...
        </div>
      )}

      {!loading && tab === 'overview' && dashboard && (
        <>
          <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              [dashboard.metrics.documents, 'Documentos', 'na empresa'],
              [dashboard.metrics.documents7d, 'Últimos 7 dias', 'novos documentos'],
              [dashboard.metrics.needsContext, 'Para revisar', 'vínculos pendentes'],
              [dashboard.metrics.members, 'Usuários', 'na equipe'],
              [dashboard.metrics.projects, 'Projetos', 'ativos'],
            ].map(([value, label, hint]) => (
              <div key={String(label)} className="rounded-2xl bg-white border border-slate-200 p-4">
                <p className="text-3xl font-black text-slate-950">{value}</p>
                <p className="font-bold text-slate-800 mt-1">{label}</p>
                <p className="text-xs text-slate-500 mt-1">{hint}</p>
              </div>
            ))}
          </section>

          <section className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-white border border-slate-200 p-5">
              <h2 className="text-xl font-black text-slate-950">Por usuário</h2>
              <p className="text-sm text-slate-500 mt-1">Quem está alimentando a operação e o que ainda precisa de revisão.</p>
              <div className="space-y-2 mt-5">
                {dashboard.byMember.map((item) => (
                  <div key={item.userId} className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">{roleLabel[item.role]} • {item.email}</p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-black">{item.documents} docs</p>
                      <p className={item.needsReview ? 'text-amber-600' : 'text-emerald-600'}>{item.needsReview} a revisar</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 p-5">
              <h2 className="text-xl font-black text-slate-950">Por projeto / missão</h2>
              <p className="text-sm text-slate-500 mt-1">Obra, atendimento, cliente, caso ou missão com visão consolidada.</p>
              <div className="space-y-2 mt-5">
                {dashboard.byProject.length ? dashboard.byProject.map((item) => (
                  <div key={item.projectId} className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.code || 'sem código'}</p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-black">{item.documents} docs</p>
                      <p className={item.needsReview ? 'text-amber-600' : 'text-emerald-600'}>{item.needsReview} a revisar</p>
                    </div>
                  </div>
                )) : (
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Crie o primeiro projeto, missão, obra, cliente ou atendimento.</div>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      {!loading && tab === 'expenses' && selected && (
        <section className="space-y-4">
          <div className="rounded-3xl bg-slate-950 text-white p-6">
            <div className="grid lg:grid-cols-[1fr_auto] gap-5 items-end">
              <div>
                <div className="inline-flex items-center gap-2 text-emerald-200 text-sm font-bold">
                  <CheckCircle2 size={17} /> COMPROVANTES PELO WHATSAPP
                </div>
                <h2 className="text-2xl sm:text-3xl font-black mt-2">Prestação de contas sem planilha e sem perder comprovante.</h2>
                <p className="text-slate-300 mt-2 max-w-3xl">
                  O funcionário envia <strong>DESPESA</strong> no WhatsApp do DocWallet, escolhe a empresa e manda foto ou PDF.
                  O arquivo continua no cofre dele e só entra nesta empresa porque ele iniciou explicitamente o fluxo de despesa.
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-4 min-w-[220px]">
                <p className="text-xs text-slate-300">Como orientar a equipe</p>
                <p className="font-bold mt-1">DESPESA → foto/PDF → próximo comprovante → SAIR</p>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              [money(expenseSummary.totalCents), 'Total capturado'],
              [expenseSummary.count, 'Comprovantes'],
              [expenseSummary.needsReview, 'Para revisar'],
              [expenseSummary.approved, 'Aprovadas'],
              [expenseSummary.rejected, 'Rejeitadas'],
            ].map(([value, label]) => (
              <div key={String(label)} className="rounded-2xl bg-white border border-slate-200 p-4">
                <p className="text-2xl font-black text-slate-950">{value}</p>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mt-1">{label}</p>
              </div>
            ))}
          </div>

          <ExpenseReportPanel key={`${user?.id || ''}:${selected.id}:${selected.role}`} workspaceId={selected.id} canReview={canReviewExpenses} />
          {canReviewExpenses && <ExpenseDuplicatePanel key={`${user?.id || ''}:${selected.id}:${selected.role}`} workspaceId={selected.id} />}
          {canReviewExpenses && <ExpensePolicyPanel key={`${user?.id || ''}:${selected.id}:${selected.role}`} workspaceId={selected.id} canEdit={canManageTeam} />}
          {canReviewExpenses && <ExpenseTripBudgetPanel key={`${user?.id || ''}:${selected.id}:${selected.role}`} workspaceId={selected.id} canEdit={canManageTeam} />}

          <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-950">Despesas recebidas</h2>
              <p className="text-sm text-slate-500 mt-1">
                {canReviewExpenses ? 'Gestores veem a equipe e revisam exceções.' : 'Você vê somente as despesas enviadas por você.'}
              </p>
            </div>

            {expenses.length ? (
              <div className="divide-y divide-slate-100">
                {expenses.map((expense) => (
                  <article key={expense.id} className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <FileText className="text-indigo-600" size={18} />
                          <p className="font-black text-slate-950">{expense.merchant || expense.documentName || 'Comprovante'}</p>
                          <span className={`text-xs font-bold rounded-full px-2.5 py-1 ${expenseStatusClass(expense.status)}`}>
                            {expenseStatusLabel(expense.status)}
                          </span>
                        </div>
                        <p className="text-2xl font-black text-slate-950 mt-2">{money(expense.amountCents)}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {expense.employeeName || 'Usuário'}{expense.employeeEmail ? ` • ${expense.employeeEmail}` : ''}
                          {expense.expenseDate ? ` • ${new Date(expense.expenseDate + 'T12:00:00').toLocaleDateString('pt-BR')}` : ''}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3 text-xs">
                          {expense.category && <span className="bg-slate-100 rounded-full px-2.5 py-1">{expense.category}</span>}
                          {expense.tripLabel && <span className="bg-indigo-50 text-indigo-700 rounded-full px-2.5 py-1">Viagem/projeto: {expense.tripLabel}</span>}
                          {expense.costCenter && <span className="bg-violet-50 text-violet-700 rounded-full px-2.5 py-1">CC: {expense.costCenter}</span>}
                          {expense.purpose && <span className="bg-emerald-50 text-emerald-700 rounded-full px-2.5 py-1">Motivo: {expense.purpose}</span>}
                        </div>
                        {expense.caption && <p className="text-sm text-slate-500 mt-3">Legenda: {expense.caption}</p>}
                      </div>

                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openWorkspaceFile(selected.id, expense.documentId)}
                          className="px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-700"
                        >
                          Ver comprovante
                        </button>
                        {canReviewExpenses && expense.status !== 'approved' && (
                          <button
                            onClick={() => reviewExpense(expense.id, 'approved')}
                            disabled={working}
                            className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold disabled:opacity-50"
                          >
                            Aprovar
                          </button>
                        )}
                        {canReviewExpenses && expense.status !== 'rejected' && (
                          <button
                            onClick={() => reviewExpense(expense.id, 'rejected')}
                            disabled={working}
                            className="px-3 py-2 bg-red-50 text-red-700 rounded-xl text-sm font-bold disabled:opacity-50"
                          >
                            Rejeitar
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-slate-500">
                <AlertTriangle className="mx-auto mb-3 text-slate-400" size={30} />
                Ainda não há despesas enviadas pelo WhatsApp para esta empresa.
              </div>
            )}
          </div>
        </section>
      )}

      {!loading && tab === 'documents' && selected && (
        <section className="space-y-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-5">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-950">Enviar documento da minha conta para a empresa</h2>
                <p className="text-sm text-slate-500 mt-1">O original continua sendo seu. O workspace recebe apenas o vínculo compartilhado.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                <select value={personalDocumentId} onChange={(event) => setPersonalDocumentId(event.target.value)} className="border border-slate-200 rounded-xl px-3 py-3 min-w-0">
                  <option value="">Escolha um documento</option>
                  {documents.map((doc) => <option key={doc.id} value={doc.id}>{doc.name}</option>)}
                </select>
                <button onClick={handleLinkDocument} disabled={working || !personalDocumentId} className="px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50">
                  Enviar para equipe
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-950">Inbox da empresa</h2>
              <p className="text-sm text-slate-500 mt-1">Revise somente as exceções. O objetivo é o gestor não precisar abrir cada arquivo.</p>
            </div>
            <div className="divide-y divide-slate-100">
              {workspaceDocs.length ? workspaceDocs.map((doc) => (
                <article key={doc.id} className="p-5">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <FileText className="text-indigo-600" size={19} />
                        <p className="font-black text-slate-950">{doc.name}</p>
                        <span className={`text-xs font-bold rounded-full px-2 py-1 ${doc.contextStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {doc.contextStatus === 'confirmed' ? 'Contexto confirmado' : 'Revisar contexto'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">Enviado por {doc.uploader.name} • {doc.intelligenceType || doc.type || 'documento'}</p>
                      {doc.summary && <p className="text-sm text-slate-600 mt-3 max-w-3xl">{doc.summary}</p>}
                      <div className="flex flex-wrap gap-2 mt-3 text-xs">
                        {doc.personName && <span className="bg-slate-100 rounded-full px-2.5 py-1">Pessoa: {doc.personName}</span>}
                        {doc.clientName && <span className="bg-slate-100 rounded-full px-2.5 py-1">Cliente: {doc.clientName}</span>}
                        {doc.project?.name && <span className="bg-indigo-50 text-indigo-700 rounded-full px-2.5 py-1">Projeto: {doc.project.name}</span>}
                        {doc.missionLabel && <span className="bg-violet-50 text-violet-700 rounded-full px-2.5 py-1">Missão: {doc.missionLabel}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button type="button" onClick={() => openWorkspaceFile(selected.id, doc.id)} className="px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-700">Baixar</button>
                      <button onClick={() => openContext(doc)} className="px-3 py-2 bg-slate-950 text-white rounded-xl text-sm font-bold inline-flex items-center gap-2">
                        <Sparkles size={15} /> {doc.contextStatus === 'confirmed' ? 'Revisar vínculo' : 'Sugerir vínculo'}
                      </button>
                    </div>
                  </div>

                  {contextDocId === doc.id && (
                    <div className="mt-4 rounded-2xl bg-indigo-50 border border-indigo-100 p-4">
                      <div className="flex items-start gap-3">
                        <Sparkles className="text-indigo-600 shrink-0 mt-1" size={20} />
                        <div className="flex-1">
                          <p className="font-bold text-indigo-950">Sugestão da Intelligence — confirme antes de salvar</p>
                          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2 mt-3">
                            <input value={contextPerson} onChange={(e) => setContextPerson(e.target.value)} placeholder="Pessoa relacionada" className="rounded-xl border border-indigo-100 px-3 py-2" />
                            <input value={contextPersonRef} onChange={(e) => setContextPersonRef(e.target.value)} placeholder="CPF/CNPJ/ref. (opcional)" className="rounded-xl border border-indigo-100 px-3 py-2" />
                            <input value={contextClient} onChange={(e) => setContextClient(e.target.value)} placeholder="Cliente" className="rounded-xl border border-indigo-100 px-3 py-2" />
                            <select value={contextProjectId} onChange={(e) => setContextProjectId(e.target.value)} className="rounded-xl border border-indigo-100 px-3 py-2">
                              <option value="">Sem projeto definido</option>
                              {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
                            </select>
                            <input value={contextMission} onChange={(e) => setContextMission(e.target.value)} placeholder="Missão / atendimento / obra" className="rounded-xl border border-indigo-100 px-3 py-2" />
                            <div className="rounded-xl bg-white border border-indigo-100 px-3 py-2 text-sm text-slate-600">
                              Confiança sugerida: {contextConfidence || '—'}
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button onClick={confirmContext} disabled={working} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold">Confirmar contexto</button>
                            <button onClick={() => setContextDocId('')} className="px-4 py-2 bg-white border border-indigo-100 rounded-xl text-sm font-bold text-slate-700">Cancelar</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              )) : (
                <div className="p-10 text-center text-slate-500">Nenhum documento compartilhado com a empresa ainda.</div>
              )}
            </div>
          </div>
        </section>
      )}

      {!loading && tab === 'team' && selected && (
        <section className="grid lg:grid-cols-[0.75fr_1.25fr] gap-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-5">
            <h2 className="text-xl font-black text-slate-950">Adicionar usuário</h2>
            <p className="text-sm text-slate-500 mt-1">Nesta primeira versão, a pessoa precisa já ter uma conta DocWallet.</p>
            {canManageTeam ? (
              <div className="space-y-3 mt-5">
                <input value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} placeholder="email@empresa.com" className="w-full border border-slate-200 rounded-xl px-3 py-3" />
                <select value={memberRole} onChange={(e) => setMemberRole(e.target.value as Exclude<WorkspaceRole, 'owner'>)} className="w-full border border-slate-200 rounded-xl px-3 py-3">
                  <option value="member">Membro — envia documentos</option>
                  <option value="manager">Gestor — acompanha operação</option>
                  <option value="admin">Administrador — gerencia equipe</option>
                </select>
                <button onClick={handleAddMember} disabled={working || !memberEmail.trim()} className="w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50 inline-flex items-center justify-center gap-2">
                  <Plus size={17} /> Adicionar
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Seu perfil não administra usuários.</div>
            )}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-5">
            <h2 className="text-xl font-black text-slate-950">Equipe</h2>
            <div className="space-y-2 mt-5">
              {members.map((member) => (
                <div key={member.userId} className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.email}</p>
                  </div>
                  <span className="text-xs font-bold bg-white border border-slate-200 px-2.5 py-1 rounded-full">{roleLabel[member.role]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {!loading && tab === 'projects' && selected && (
        <section className="grid lg:grid-cols-[0.75fr_1.25fr] gap-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-5">
            <h2 className="text-xl font-black text-slate-950">Novo projeto / missão</h2>
            <p className="text-sm text-slate-500 mt-1">Pode representar obra, cliente, atendimento, caso, evento, viagem ou qualquer unidade operacional.</p>
            {canManageProjects ? (
              <div className="space-y-3 mt-5">
                <input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Ex.: Obra Riviera" className="w-full border border-slate-200 rounded-xl px-3 py-3" />
                <input value={projectCode} onChange={(e) => setProjectCode(e.target.value)} placeholder="Código opcional" className="w-full border border-slate-200 rounded-xl px-3 py-3" />
                <button onClick={handleCreateProject} disabled={working || !projectName.trim()} className="w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50 inline-flex items-center justify-center gap-2">
                  <FolderKanban size={17} /> Criar
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Seu perfil não pode criar projetos.</div>
            )}
          </div>
          <div className="rounded-3xl bg-white border border-slate-200 p-5">
            <h2 className="text-xl font-black text-slate-950">Projetos ativos</h2>
            <div className="space-y-2 mt-5">
              {projects.length ? projects.map((project) => (
                <div key={project.id} className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">{project.name}</p>
                    <p className="text-xs text-slate-500">{project.code || 'Sem código'}</p>
                  </div>
                  <CheckCircle2 className="text-emerald-600" size={20} />
                </div>
              )) : (
                <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Nenhum projeto criado ainda.</div>
              )}
            </div>
          </div>
        </section>
      )}

      {working && (
        <div className="fixed bottom-5 right-5 rounded-full bg-slate-950 text-white px-4 py-2 text-sm font-bold shadow-xl inline-flex items-center gap-2">
          <Loader2 className="animate-spin" size={16} /> Salvando...
        </div>
      )}

      {dashboard?.metrics.needsContext ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4 flex items-start gap-3 text-sm text-amber-900">
          <AlertTriangle size={19} className="shrink-0 mt-0.5" />
          <p><strong>{dashboard.metrics.needsContext} documento(s)</strong> ainda precisam de confirmação de pessoa/projeto. Isso evita que a IA atribua um documento ao contexto errado.</p>
        </div>
      ) : null}

      <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600">Voltar para minha Inbox <ArrowRight size={16} /></a>
    </main>
  );
}
