import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  FileSignature,
  FileText,
  LogOut,
  Menu,
  Plus,
  Shield,
  Upload,
  Users,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';
import { useDocumentsWithAuth } from '../hooks/useDocumentsWithAuth';
import { Document } from '../types/document';
import { DocumentType } from '../types/document';
import { AddDocumentModal } from './AddDocumentModal';
import { AuthModal } from './AuthModal';
import { CategoryTabs } from './CategoryTabs';
import { CertificateHistoryPanel } from './CertificateHistoryPanel';
import { CertificateLookupPage } from './CertificateLookupPage';
import { DocFlowBusinessPage } from './DocFlowBusinessPage';
import { DocumentGrid } from './DocumentGrid';
import { DocumentViewerModal } from './DocumentViewerModal';
import { FreeHashValidatorPage } from './FreeHashValidatorPage';
import { NativeAttentionPage } from './NativeAttentionPage';
import { SearchBar } from './Header';
import { NativeSignaturesPage } from './NativeSignaturesPage';
import { ShareModal } from './ShareModal';
import { Toast } from './Toast';
import { OnboardingPrompt } from './OnboardingPrompt';
import { WhatsAppInboxCard } from './WhatsAppInboxCard';
import { PlansPage } from './PlansPage';

type NativeTab = 'inbox' | 'attention' | 'sign' | 'more';
type MoreTool = 'docflow' | 'hash' | 'certificate' | 'plans' | null;

type NativeDocWalletAppProps = {
  initialPath?: string;
};

const pathToTab = (path: string): NativeTab => {
  if (path === '/inteligencia') return 'attention';
  if (path === '/assinaturas') return 'sign';
  if (path === '/docflow' || path === '/docflow-business' || path === '/planos') return 'more';
  return 'inbox';
};

const tabToPath: Record<NativeTab, string> = {
  inbox: '/',
  attention: '/inteligencia',
  sign: '/assinaturas',
  more: '/',
};

const tabs = [
  { id: 'inbox' as const, label: 'Inbox', Icon: Upload },
  { id: 'attention' as const, label: 'Pendências', Icon: BadgeCheck },
  { id: 'sign' as const, label: 'Assinar', Icon: FileSignature },
  { id: 'more' as const, label: 'Mais', Icon: Menu },
];

export const NativeDocWalletApp: React.FC<NativeDocWalletAppProps> = ({ initialPath = '/' }) => {
  const {
    user,
    documents,
    allDocuments,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    addDocument,
    deleteDocument,
    getCategoryCount,
    handleLogout,
    toast,
    isLoading,
    isAuthLoading,
  } = useDocumentsWithAuth();

  const [tab, setTab] = useState<NativeTab>(() => pathToTab(initialPath));
  const [moreTool, setMoreTool] = useState<MoreTool>(() => (
    initialPath === '/docflow' || initialPath === '/docflow-business'
      ? 'docflow'
      : initialPath === '/planos'
        ? 'plans'
        : null
  ));
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [shareDocument, setShareDocument] = useState<Document | null>(null);

  const userLabel = useMemo(() => user?.email?.split('@')[0] || 'Conta', [user?.email]);
  const userInitial = user?.email?.[0]?.toUpperCase() || 'U';

  const selectTab = (next: NativeTab) => {
    setTab(next);
    setMoreTool(null);
    const path = tabToPath[next];
    if (window.location.pathname !== path) {
      window.history.replaceState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddClick = () => {
    if (!user) setShowAuthModal(true);
    else setShowAddModal(true);
  };

  const handleAddDocument = async (name: string, type: DocumentType, file: File) => {
    await addDocument(name, type, file);
  };

  const topBar = (
    <header
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="h-16 px-4 flex items-center justify-between gap-3">
        <button type="button" onClick={() => selectTab('inbox')} className="flex items-center gap-3 min-w-0 text-left">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-md shrink-0">
            <Wallet size={21} className="text-white" />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-black text-slate-900 truncate">DocWallet</span>
            <span className="block text-[11px] text-slate-500 truncate">documentos que viram ação</span>
          </span>
        </button>

        {user ? (
          <div className="flex items-center gap-2">
            <span className="hidden min-[390px]:block text-xs text-slate-500 max-w-24 truncate">{userLabel}</span>
            <button
              type="button"
              onClick={() => setShowAccountMenu(true)}
              className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold active:scale-95"
              aria-label="Abrir conta e privacidade"
              title="Conta e privacidade"
            >
              {userInitial}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAuthModal(true)}
            className="min-h-10 px-4 rounded-full bg-slate-900 text-white text-sm font-bold active:scale-95"
          >
            Entrar
          </button>
        )}
      </div>
    </header>
  );

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-semibold text-slate-700">Abrindo seu DocWallet...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex-1 px-6 py-10 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-xl shadow-indigo-950/30">
              <Wallet size={25} />
            </div>
            <div>
              <h1 className="text-xl font-black">DocWallet</h1>
              <p className="text-xs text-slate-400">documentos que viram ação</p>
            </div>
          </div>

          <div className="py-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-xs font-semibold text-indigo-100 mb-5">
              <BadgeCheck size={15} /> simples por fora, poderoso por trás
            </div>
            <h2 className="text-4xl font-black leading-tight tracking-tight">
              Mande o documento.<br /><span className="text-indigo-400">O DocWallet ajuda a resolver.</span>
            </h2>
            <p className="mt-5 text-slate-300 leading-relaxed max-w-sm">
              Organize documentos, veja pendências, crie contratos, envie para assinatura e baixe o PDF final — sem navegar por telas técnicas.
            </p>

            <div className="grid grid-cols-4 gap-2 mt-8">
              {tabs.map(({ id, label, Icon }) => (
                <div key={id} className="text-center">
                  <div className="mx-auto w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Icon size={18} className="text-indigo-200" />
                  </div>
                  <p className="mt-2 text-[10px] text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="w-full min-h-14 rounded-2xl bg-white text-slate-950 font-black text-base active:scale-[0.99]"
            >
              Entrar ou criar conta
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">O mesmo ambiente seguro do DocWallet Web.</p>
          </div>
        </div>
        {showAuthModal && (
          <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onSuccess={() => setShowAuthModal(false)} />
        )}
        {toast && <Toast message={toast.message} type={toast.type} />}
      </div>
    );
  }

  const inboxView = (
    <>
      <section className="px-4 pt-5 pb-7 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">Inbox inteligente</p>
            <h2 className="text-2xl font-black mt-1">Seus documentos entram aqui</h2>
            <p className="text-sm text-indigo-100 mt-1">
              {allDocuments.length > 0 ? `${allDocuments.length} documento${allDocuments.length === 1 ? '' : 's'} • a análise começa automaticamente` : 'Adicione seu primeiro documento e deixe o DocWallet começar a organizar'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddClick}
            className="w-12 h-12 rounded-2xl bg-white text-indigo-700 flex items-center justify-center shadow-lg active:scale-95 shrink-0"
            aria-label="Adicionar documento"
          >
            <Plus size={22} />
          </button>
        </div>
      </section>

      <div className="px-4 -mt-3 relative z-10">
        <WhatsAppInboxCard />
      </div>

      <div className="-mt-1 relative z-10">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </div>
      <CategoryTabs activeCategory={activeCategory} onCategoryChange={setActiveCategory} getCategoryCount={getCategoryCount} />
      <DocumentGrid
        documents={documents}
        onDocumentClick={setSelectedDocument}
        onShareDocument={(document) => setShareDocument(document)}
        isLoading={isLoading}
      />
    </>
  );

  const moreHome = (
    <div className="px-4 py-5 space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Mais</p>
        <h2 className="text-2xl font-black text-slate-900 mt-1">Quando você precisar de mais poder</h2>
        <p className="text-sm text-slate-500 mt-1">Contratos, equipe, automações e provas continuam disponíveis sem poluir o dia a dia.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <a href="/modelos" className="text-left min-h-32 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm active:scale-[0.99]">
          <FileText size={24} className="text-indigo-600" />
          <p className="font-black text-slate-900 mt-4">Criar contrato</p>
          <p className="text-xs text-slate-500 mt-1">Use um modelo, ajuste e envie para assinatura.</p>
        </a>

        <a href="/equipe" className="text-left min-h-32 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm active:scale-[0.99]">
          <Users size={24} className="text-violet-600" />
          <p className="font-black text-slate-900 mt-4">Equipe e gestor</p>
          <p className="text-xs text-slate-500 mt-1">Usuários, projetos, missões e visão consolidada.</p>
        </a>

        <button
          type="button"
          onClick={() => setMoreTool('docflow')}
          className="text-left min-h-32 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm active:scale-[0.99]"
        >
          <Workflow size={24} className="text-violet-600" />
          <p className="font-black text-slate-900 mt-4">Automatizar</p>
          <p className="text-xs text-slate-500 mt-1">Use DocFlow quando a operação exigir regras e aprovações.</p>
        </button>

        <button
          type="button"
          onClick={() => setMoreTool('hash')}
          className="text-left min-h-32 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm active:scale-[0.99]"
        >
          <Shield size={24} className="text-emerald-600" />
          <p className="font-black text-slate-900 mt-4">Validar documento</p>
          <p className="text-xs text-slate-500 mt-1">Confira hash e integridade quando precisar comprovar.</p>
        </button>
      </div>

      <button
        type="button"
        onClick={() => setMoreTool('plans')}
        className="w-full rounded-2xl bg-indigo-600 text-white p-4 flex items-center justify-between gap-3 text-left"
      >
        <div>
          <p className="font-black">Planos e assinatura</p>
          <p className="text-xs text-indigo-100 mt-1">Grátis, Pro e Equipe com upgrade por Pix.</p>
        </div>
        <BadgeCheck size={24} className="text-indigo-100 shrink-0" />
      </button>

      <button
        type="button"
        onClick={() => setMoreTool('certificate')}
        className="w-full rounded-2xl bg-slate-950 text-white p-4 flex items-center justify-between gap-3 text-left"
      >
        <div>
          <p className="font-black">Consultar certificado</p>
          <p className="text-xs text-slate-300 mt-1">Verifique certificados e provas técnicas do DocWallet.</p>
        </div>
        <BadgeCheck size={24} className="text-indigo-300 shrink-0" />
      </button>
    </div>
  );

  const moreView = moreTool ? (
    <div className="pb-6">
      <div className="sticky top-16 z-30 bg-slate-50/95 backdrop-blur border-b border-slate-200 px-4 py-3">
        <button
          type="button"
          onClick={() => setMoreTool(null)}
          className="inline-flex items-center gap-2 min-h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700"
        >
          <ArrowLeft size={17} /> Voltar para Mais
        </button>
      </div>
      {moreTool === 'docflow'
        ? <DocFlowBusinessPage user={user} documents={allDocuments} onLogin={() => setShowAuthModal(true)} onAddDocument={handleAddClick} />
        : moreTool === 'hash'
          ? <FreeHashValidatorPage />
          : moreTool === 'plans'
            ? <PlansPage user={user} onLogin={() => setShowAuthModal(true)} />
            : <CertificateLookupPage />}
    </div>
  ) : moreHome;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {topBar}

      <main className="pb-28">
        {tab === 'inbox' && inboxView}
        {tab === 'attention' && <NativeAttentionPage user={user} documents={allDocuments} />}
        {tab === 'sign' && <NativeSignaturesPage user={user} onLogin={() => setShowAuthModal(true)} />}
        {tab === 'more' && moreView}
      </main>

      <nav
        className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur px-1 pt-2"
        style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
        aria-label="Navegação principal"
      >
        <div className="grid grid-cols-4">
          {tabs.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                className={`min-h-14 flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${active ? 'text-indigo-700 bg-indigo-50' : 'text-slate-500'}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                <span className="text-[10px] font-bold">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showAddModal && (
        <AddDocumentModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAddDocument} />
      )}

      {selectedDocument && (
        <DocumentViewerModal document={selectedDocument} onClose={() => setSelectedDocument(null)} onDelete={deleteDocument} />
      )}

      {shareDocument && (
        <ShareModal document={shareDocument} onClose={() => setShareDocument(null)} />
      )}

      {showAuthModal && (
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onSuccess={() => setShowAuthModal(false)} />
      )}

      {showAccountMenu && (
        <div className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center" onClick={() => setShowAccountMenu(false)}>
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl"
            style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-indigo-600">Conta</p>
                <h2 className="text-xl font-black text-slate-900 mt-1">Conta e privacidade</h2>
                <p className="text-sm text-slate-500 mt-1 break-all">{user.email}</p>
                <p className="text-xs text-indigo-600 font-bold mt-1">Plano {user.plan || 'free'}</p>
              </div>
              <button onClick={() => setShowAccountMenu(false)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center" aria-label="Fechar conta e privacidade">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-2">
              <a href="/planos" className="block w-full min-h-12 rounded-2xl bg-indigo-50 border border-indigo-100 px-4 py-3 font-black text-indigo-700">Planos e assinatura</a>
              <a href="/privacy" className="block w-full min-h-12 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 font-bold text-slate-800">Política de Privacidade</a>
              <a href="/terms" className="block w-full min-h-12 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 font-bold text-slate-800">Termos de Uso</a>
              <a href="/delete-account" className="block w-full min-h-12 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 font-black text-red-700">Excluir conta e dados</a>
              <button
                type="button"
                onClick={() => { setShowAccountMenu(false); handleLogout(); }}
                className="w-full min-h-12 rounded-2xl bg-slate-950 text-white font-black flex items-center justify-center gap-2"
              >
                <LogOut size={18} /> Sair da conta
              </button>
            </div>
          </div>
        </div>
      )}

      <OnboardingPrompt />
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};
