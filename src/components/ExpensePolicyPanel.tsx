import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  ExpensePolicyLimit, ExpensePolicyReview, getWorkspaceExpensePolicies,
  getWorkspaceExpenseCompliance, setWorkspaceExpensePolicy,
} from '../lib/workspaces';

const categories: Record<string, string> = {
  alimentacao: 'Alimentação', transporte: 'Transporte', hospedagem: 'Hospedagem',
  passagem: 'Passagens', material: 'Materiais', servico: 'Serviços', outros: 'Outros',
};
const statuses: Record<string, string> = {
  approved: 'Aprovada', rejected: 'Rejeitada', submitted: 'Enviada', needs_review: 'Revisar',
};
function money(cents: number | null, currency: string) {
  if (cents === null) return 'Valor não identificado';
  try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100); }
  catch { return currency + ' ' + (cents / 100).toFixed(2); }
}
function parseLimit(raw: string): number | null {
  const value = raw.trim();
  if (!/^\d{1,8}([,.]\d{1,2})?$/.test(value)) return null;
  const [whole, decimal = ''] = value.replace(',', '.').split('.');
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
  return cents > 0 && cents <= 1000000000 ? cents : null;
}

export function ExpensePolicyPanel({ workspaceId, canEdit }: { workspaceId: string; canEdit: boolean }) {
  const [limits, setLimits] = useState<ExpensePolicyLimit[] | null>(null);
  const [review, setReview] = useState<ExpensePolicyReview | null>(null);
  const [category, setCategory] = useState('alimentacao');
  const [currency, setCurrency] = useState('BRL');
  const [value, setValue] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const mounted = useRef(false);
  const writeLock = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setLimits(null);
    setReview(null);
    Promise.all([
      getWorkspaceExpensePolicies(workspaceId, controller.signal),
      getWorkspaceExpenseCompliance(workspaceId, controller.signal),
    ]).then(([nextLimits, nextReview]) => {
      if (!controller.signal.aborted) {
        setLimits(nextLimits); setReview(nextReview);
      }
    }).catch(err => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Não foi possível consultar.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [workspaceId, attempt]);

  async function changeLimit(nextCategory: string, nextCurrency: string, cents: number | null) {
    if (!canEdit || loading || writeLock.current || !limits) return;
    writeLock.current = true;
    setSaving(true); setError(''); setNotice('');
    try {
      await setWorkspaceExpensePolicy(workspaceId, nextCategory, nextCurrency, cents);
      if (mounted.current) {
        setNotice(cents === null ? 'Limite removido.' : 'Limite salvo.');
        setValue('');
        setLoading(true);
        setAttempt(n => n + 1);
      }
    } catch (err) {
      if (mounted.current) {
        setError(err instanceof Error ? err.message : 'Não foi possível salvar.');
        setLimits(null);
        setReview(null);
      }
    } finally {
      writeLock.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  const busy = loading || saving;
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950 flex items-center gap-2">
            <ShieldCheck size={20} className="text-emerald-700" /> Políticas de despesas
          </h2>
          <p className="text-sm text-slate-600 mt-1">Limites por comprovante, categoria e moeda. Alertas consultivos: não bloqueiam nem rejeitam despesas automaticamente.</p>
        </div>
        <button type="button" disabled={busy} onClick={() => setAttempt(n => n + 1)}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold disabled:opacity-50">Atualizar</button>
      </div>
      <div aria-live="polite">
        {loading && <p className="text-sm text-slate-500">Consultando políticas e despesas...</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
        {notice && <p className="text-sm text-emerald-700">{notice}</p>}
      </div>
      {limits && (
        <>
          {!limits.length && <p className="text-sm text-slate-600">Nenhum limite configurado. Nenhuma regra é aplicada por padrão.</p>}
          {limits.length > 0 && <ul className="divide-y divide-slate-100">
            {limits.map(limit => <li key={limit.category + ':' + limit.currency} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div><p className="font-semibold">{categories[limit.category] || limit.category}</p><p className="text-sm text-slate-600">{money(limit.maxReceiptCents, limit.currency)} por comprovante</p></div>
              {canEdit && <button type="button" disabled={busy} className="text-sm text-red-700 underline disabled:opacity-50"
                onClick={() => {
                  if (window.confirm('Remover este limite? Nenhuma despesa será alterada.')) void changeLimit(limit.category, limit.currency, null);
                }}>Remover</button>}
            </li>)}
          </ul>}
          {canEdit && <form className="grid sm:grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4" onSubmit={e => {
            e.preventDefault();
            const cents = parseLimit(value);
            const code = currency.trim().toUpperCase();
            if (cents === null || !/^[A-Z]{3}$/.test(code)) { setError('Informe um valor positivo, sem separador de milhares, e uma moeda de três letras.'); return; }
            const existing = limits.find(item => item.category === category && item.currency === code);
            if (existing && !window.confirm('Substituir o limite atual por ' + money(cents, code) + '?')) return;
            void changeLimit(category, code, cents);
          }}>
            <label className="text-sm font-semibold">Categoria
              <select className="block w-full rounded-xl border border-slate-300 p-2 mt-1" value={category} disabled={busy} onChange={e => setCategory(e.target.value)}>
                {Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">Moeda
              <input className="block w-full rounded-xl border border-slate-300 p-2 mt-1" value={currency} maxLength={3} required disabled={busy} onChange={e => setCurrency(e.target.value.toUpperCase())} />
            </label>
            <label className="text-sm font-semibold">Limite por comprovante
              <input className="block w-full rounded-xl border border-slate-300 p-2 mt-1" inputMode="decimal" placeholder="150,00" value={value} maxLength={11} required disabled={busy} onChange={e => setValue(e.target.value)} />
            </label>
            <button type="submit" disabled={busy} className="sm:col-span-3 rounded-xl bg-slate-950 text-white font-bold py-2 px-4 disabled:opacity-50">{saving ? 'Salvando...' : 'Salvar limite'}</button>
          </form>}
          {!canEdit && <p className="text-xs text-slate-500">Somente administradores e proprietários podem editar limites.</p>}
        </>
      )}
      {review && <div className="border-t border-slate-200 pt-4 space-y-2">
        <h3 className="font-bold text-slate-950">Revisão de conformidade</h3>
        <p className="text-xs text-slate-500">Comparação com a política atual, inclusive para despesas antigas. Não é uma decisão histórica nem cobre categorias sem limite.</p>
        {!review.findings.length && <p className="text-sm text-slate-600">Nenhum alerta nas regras configuradas.</p>}
        {review.findings.map(item => <article key={item.expenseId} className="rounded-xl border border-amber-200 p-3 text-sm">
          <p className="font-semibold break-all">{item.documentName || 'Comprovante'} — {categories[item.category] || item.category}</p>
          <p>{item.reason === 'missing_amount' ? 'Valor precisa ser identificado' : 'Acima do limite por comprovante'}</p>
          <p>{money(item.amountCents, item.currency)} · Limite: {money(item.maxReceiptCents, item.currency)}</p>
          <p className="text-xs text-slate-500 break-all">Status: {statuses[item.status] || item.status} · Referência: {item.expenseId}</p>
        </article>)}
        {review.hasMore && <p className="text-xs text-slate-500">Há outros alertas; exibindo os 100 mais recentes.</p>}
      </div>}
    </section>
  );
}
