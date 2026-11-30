import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CalendarClock,
  FileSignature,
  Loader2,
  Search,
} from 'lucide-react';
import { Document } from '../types/document';
import {
  getIntelligenceDashboard,
  IntelligenceDashboard,
  searchIntelligence,
} from '../lib/intelligence';
import { BackendUser } from '../lib/backendSession';

interface Props {
  user: BackendUser;
  documents: Document[];
}

export function NativeAttentionPage({ user, documents }: Props) {
  const [dashboard, setDashboard] = useState<IntelligenceDashboard | null>(null);
  const [query, setQuery] = useState('O que precisa da minha atenção?');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setDashboard(await getIntelligenceDashboard());
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar as pendências.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) load().catch(() => undefined);
  }, [user?.id, documents.length]);

  const runSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      setResults(await searchIntelligence(query, 90));
    } catch (err: any) {
      setError(err?.message || 'Não foi possível consultar seus documentos.');
    } finally {
      setLoading(false);
    }
  };

  const metrics = dashboard?.metrics || {
    documents: documents.length,
    documentsAnalyzed: 0,
    activeContracts: 0,
    expiringIn30Days: 0,
    pendingSignatures: 0,
    documentsWithAlerts: 0,
  };

  return (
    <div className="px-4 py-5 space-y-5">
      <section>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-600">Pendências</p>
        <h2 className="text-2xl font-black text-slate-950 mt-1">O que precisa da sua atenção</h2>
        <p className="text-sm text-slate-500 mt-1">Prazos, alertas e assinaturas primeiro. O resto pode esperar.</p>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <a href="/assinaturas" className="rounded-2xl bg-white border border-slate-200 p-3">
          <FileSignature size={20} className="text-indigo-600" />
          <p className="text-2xl font-black mt-3">{metrics.pendingSignatures}</p>
          <p className="text-[11px] text-slate-500 mt-1">assinaturas</p>
        </a>
        <div className="rounded-2xl bg-white border border-slate-200 p-3">
          <CalendarClock size={20} className="text-amber-600" />
          <p className="text-2xl font-black mt-3">{metrics.expiringIn30Days}</p>
          <p className="text-[11px] text-slate-500 mt-1">prazos em 30d</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-3">
          <AlertTriangle size={20} className="text-red-500" />
          <p className="text-2xl font-black mt-3">{metrics.documentsWithAlerts}</p>
          <p className="text-[11px] text-slate-500 mt-1">alertas</p>
        </div>
      </section>

      {error && <div className="rounded-2xl bg-red-50 border border-red-100 text-red-700 p-4 text-sm">{error}</div>}

      <section className="rounded-3xl bg-white border border-slate-200 p-5">
        <div className="flex items-start gap-3">
          <Brain className="text-indigo-600 shrink-0" size={24} />
          <div>
            <h3 className="font-black text-slate-950">Pergunte aos seus documentos</h3>
            <p className="text-sm text-slate-500 mt-1">Ex.: qual contrato vence primeiro? Quem ainda precisa assinar?</p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <textarea
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            rows={2}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm resize-none"
          />
          <button onClick={runSearch} disabled={loading || !query.trim()} className="w-full rounded-2xl bg-slate-950 text-white min-h-12 font-black inline-flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="animate-spin" size={17} /> : <Search size={17} />} Perguntar
          </button>
        </div>
      </section>

      {results.length > 0 && (
        <section className="space-y-2">
          <p className="text-xs font-black uppercase tracking-wide text-slate-400">Encontrado nos seus documentos</p>
          {results.slice(0, 5).map((item) => (
            <article key={item.document.id} className="rounded-2xl bg-white border border-slate-200 p-4">
              <p className="font-black text-slate-950">{item.document.name}</p>
              {item.intelligence?.summary && <p className="text-sm text-slate-600 mt-2">{item.intelligence.summary}</p>}
              {item.reasons?.length ? <p className="text-xs text-indigo-600 mt-2">{item.reasons.join(' • ')}</p> : null}
            </article>
          ))}
        </section>
      )}

      <section className="rounded-3xl bg-white border border-slate-200 p-5">
        <h3 className="font-black text-slate-950">Próximos prazos e alertas</h3>
        <div className="space-y-2 mt-4">
          {dashboard?.upcomingExpirations?.length ? dashboard.upcomingExpirations.slice(0, 6).map((alert) => (
            <div key={alert.id} className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
              <p className="font-bold text-amber-950">{alert.title}</p>
              <p className="text-sm text-amber-800 mt-1">{alert.message}</p>
            </div>
          )) : (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-800">
              Nenhum prazo crítico encontrado agora.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
