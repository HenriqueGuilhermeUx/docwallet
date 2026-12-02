import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  FileCheck2,
  FilePlus2,
  FileSignature,
  MessageCircle,
  ShieldCheck,
  Sparkles,  Workflow,
} from 'lucide-react';
import { Category, Document } from '../types/document';
import { getIntelligenceDashboard, IntelligenceDashboard } from '../lib/intelligence';
import { SearchBar } from './Header';
import { CategoryTabs } from './CategoryTabs';
import { DocumentGrid } from './DocumentGrid';
import { CertificateHistoryPanel } from './CertificateHistoryPanel';
import { WhatsAppInboxCard } from './WhatsAppInboxCard';

interface Props {
  allDocuments: Document[];
  documents: Document[];
  activeCategory: Category | 'all';
  onCategoryChange: (category: Category | 'all') => void;
  getCategoryCount: (category: Category | 'all') => number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isLoading: boolean;
  onAddDocument: () => void;
  onDocumentClick: (doc: Document) => void;
  onShareDocument: (doc: Document) => void;
  onAuthenticateDocument: (doc: Document) => void;
  onOpenBlockchain: () => void;
  onOpenIdentity: () => void;
}

const Metric = ({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: number;
  hint: string;
  href: string;
}) => (
  <a href={href} className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-200 hover:shadow-sm transition-all">
    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <div className="flex items-end justify-between gap-3 mt-2">
      <p className="text-3xl font-black text-slate-950">{value}</p>
      <ArrowRight size={18} className="text-slate-400" />
    </div>
    <p className="text-xs text-slate-500 mt-2">{hint}</p>
  </a>
);

export function WorkspaceHome({
  allDocuments,
  documents,
  activeCategory,
  onCategoryChange,
  getCategoryCount,
  searchQuery,
  onSearchChange,
  isLoading,
  onAddDocument,
  onDocumentClick,
  onShareDocument,
  onAuthenticateDocument,
  onOpenBlockchain,
  onOpenIdentity,
}: Props) {
  const [dashboard, setDashboard] = useState<IntelligenceDashboard | null>(null);

  useEffect(() => {
    let active = true;
    getIntelligenceDashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch(() => {
        // A indisponibilidade da camada de inteligência não pode bloquear o cofre.
      });
    return () => {
      active = false;
    };
  }, [allDocuments.length]);

  const metrics = dashboard?.metrics || {
    documents: allDocuments.length,
    documentsAnalyzed: 0,
    activeContracts: 0,
    expiringIn30Days: 0,
    pendingSignatures: 0,
    documentsWithAlerts: 0,
  };

  return (
    <main className="pb-10">
      <section className="bg-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8 lg:py-10 grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1 text-sm font-bold text-indigo-100">
              <Sparkles size={16} /> Inbox inteligente
            </div>
            <h1 className="text-3xl sm:text-4xl font-black mt-4 leading-tight">
              Seus documentos entram. O DocWallet organiza o que precisa acontecer.
            </h1>
            <p className="text-slate-300 mt-3 max-w-2xl leading-relaxed">
              Adicione um arquivo e a análise começa automaticamente. Depois, acompanhe prazos, assinaturas, contratos e pendências sem navegar por telas técnicas.
            </p>

            <div className="flex flex-wrap gap-3 mt-6">
              <button onClick={onAddDocument} className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-colors">
                <FilePlus2 size={18} /> Adicionar documento
              </button>
              <a href="/modelos" className="inline-flex items-center gap-2 px-5 py-3 bg-white text-slate-950 rounded-xl font-bold hover:bg-slate-100 transition-colors">
                <FileSignature size={18} /> Criar contrato
              </a>
              <a href="/assinaturas" className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 border border-white/10 rounded-xl font-bold hover:bg-white/15 transition-colors">
                <FileSignature size={18} /> Enviar para assinar
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-white text-slate-950 p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">Precisa da sua atenção</p>
                <p className="text-xl font-black mt-1">O que fazer agora</p>
              </div>
              <Brain className="text-indigo-600" size={26} />
            </div>
            <div className="grid grid-cols-3 gap-2 mt-5">
              <Metric label="Assinaturas" value={metrics.pendingSignatures} hint="pendentes" href="/assinaturas" />
              <Metric label="Prazos" value={metrics.expiringIn30Days} hint="em 30 dias" href="/inteligencia" />
              <Metric label="Alertas" value={metrics.documentsWithAlerts} hint="para revisar" href="/inteligencia" />
            </div>
            <a href="/inteligencia" className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 text-white px-4 py-3 font-bold text-sm">
              Ver pendências e perguntar aos documentos <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4">
        <section className="grid md:grid-cols-4 gap-3 -mt-4 relative z-10">
          <button onClick={onAddDocument} className="text-left bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-indigo-200">
            <FilePlus2 className="text-indigo-600" size={22} />
            <p className="font-bold text-slate-900 mt-3">Receber</p>
            <p className="text-xs text-slate-500 mt-1">Upload, arquivo ou câmera no app.</p>
          </button>
          <a href="/inteligencia" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-indigo-200">
            <Brain className="text-indigo-600" size={22} />
            <p className="font-bold text-slate-900 mt-3">Entender</p>
            <p className="text-xs text-slate-500 mt-1">Partes, datas, valores, obrigações e alertas.</p>
          </a>
          <a href="/como-usar" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-emerald-200">
            <MessageCircle className="text-emerald-600" size={22} />
            <p className="font-bold text-slate-900 mt-3">WhatsApp</p>
            <p className="text-xs text-slate-500 mt-1">Envie documentos, comprovantes, consulte pendências e acompanhe assinaturas.</p>
          </a>
          <a href="/modelos" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-violet-200">
            <FileSignature className="text-violet-600" size={22} />
            <p className="font-bold text-slate-900 mt-3">Criar contrato</p>
            <p className="text-xs text-slate-500 mt-1">Comece por um modelo e siga para assinatura.</p>
          </a>
        </section>

        <div className="mt-6">
          <WhatsAppInboxCard />
        </div>

        <section className="mt-4 rounded-2xl bg-indigo-50 border border-indigo-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="font-black text-slate-950">Não sabe qual recurso usar?</p>
            <p className="text-sm text-slate-600 mt-1">A central Como usar mostra cada cenário: documentos, despesas, contratos, assinaturas, pendências, equipe e automações.</p>
          </div>
          <a href="/como-usar" className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm">
            Ver passo a passo <ArrowRight size={16} />
          </a>
        </section>

        <section className="mt-8 bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-indigo-600 font-bold text-sm">
                <Sparkles size={16} /> INBOX INTELIGENTE
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 mt-2">Todos os documentos, sem complicação.</h2>
              <p className="text-sm text-slate-500 mt-2 max-w-2xl">
                O arquivo continua no seu cofre. Por trás, o DocWallet já dispara a análise para identificar o que é importante e transformar documento em ação.
              </p>
            </div>
            <div className="text-sm text-slate-500">
              <strong className="text-slate-900">{allDocuments.length}</strong> documento{allDocuments.length === 1 ? '' : 's'} no cofre
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 pb-2">
            <SearchBar value={searchQuery} onChange={onSearchChange} />
            <CategoryTabs
              activeCategory={activeCategory}
              onCategoryChange={onCategoryChange}
              getCategoryCount={getCategoryCount}
            />
            <DocumentGrid
              documents={documents}
              onDocumentClick={onDocumentClick}
              onShareDocument={onShareDocument}
              onAuthenticateDocument={onAuthenticateDocument}
              isLoading={isLoading}
            />
          </div>
        </section>

        <section className="mt-6 grid lg:grid-cols-[1fr_0.8fr] gap-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-amber-500" size={24} />
              <div>
                <h2 className="font-black text-slate-950">Pendências em vez de dashboards complicados</h2>
                <p className="text-sm text-slate-500 mt-1">O painel mostra primeiro o que exige ação.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {dashboard?.upcomingExpirations?.length ? dashboard.upcomingExpirations.slice(0, 3).map((alert) => (
                <a key={alert.id} href="/inteligencia" className="block rounded-2xl bg-amber-50 border border-amber-100 p-4">
                  <p className="font-bold text-amber-950">{alert.title}</p>
                  <p className="text-sm text-amber-800 mt-1">{alert.message}</p>
                </a>
              )) : (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 flex items-center gap-3">
                  <FileCheck2 className="text-emerald-600" size={22} />
                  <div>
                    <p className="font-bold text-emerald-950">Nada urgente por aqui</p>
                    <p className="text-sm text-emerald-800">Quando o DocWallet encontrar um prazo ou alerta, ele aparece aqui.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-slate-100 border border-slate-200 p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Ferramentas avançadas</p>
            <h2 className="font-black text-slate-950 text-xl mt-2">O poder continua aqui — só não atrapalha.</h2>
            <p className="text-sm text-slate-600 mt-2">DocFlow, certificados, hash, identidade e validação continuam disponíveis quando você precisar.</p>
            <div className="grid sm:grid-cols-2 gap-2 mt-5">
              <a href="/docflow" className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800 inline-flex items-center gap-2">
                <Workflow size={17} /> Automatizar fluxo
              </a>
              <a href="/validar-documento" className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800 inline-flex items-center gap-2">
                <ShieldCheck size={17} /> Validar documento
              </a>
              <button onClick={onOpenBlockchain} className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800 text-left">
                Validação avançada
              </button>
              <button onClick={onOpenIdentity} className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800 text-left">
                Identidade digital
              </button>
            </div>
          </div>
        </section>

        <details className="mt-6 rounded-3xl border border-slate-200 bg-white">
          <summary className="cursor-pointer p-5 font-bold text-slate-800">Histórico técnico e certificados</summary>
          <div className="border-t border-slate-100">
            <CertificateHistoryPanel />
          </div>
        </details>
      </div>
    </main>
  );
}
