import { useEffect, useRef, useState } from 'react';
import { Wallet } from 'lucide-react';
import { getWorkspaceTripBudgets, setWorkspaceTripBudget, TripBudgetInput, TripBudgetReport } from '../lib/workspaces';

const format = (cents: number, currency: string) => {
  try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100); }
  catch { return currency + ' ' + (cents / 100).toFixed(2); }
};
function parseCents(value: string) {
  if (!/^\d{1,8}([,.]\d{1,2})?$/.test(value.trim())) return null;
  const [whole, decimal = ''] = value.trim().replace(',', '.').split('.');
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
  return cents > 0 && cents <= 1000000000 ? cents : null;
}
const keyFor = (item: TripBudgetInput) => JSON.stringify([item.tripLabel, item.currency, item.start, item.end]);

export function ExpenseTripBudgetPanel({ workspaceId, canEdit }: { workspaceId: string; canEdit: boolean }) {
  const [report, setReport] = useState<TripBudgetReport | null>(null);
  const [trip, setTrip] = useState('');
  const [currency, setCurrency] = useState('BRL');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [value, setValue] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const mounted = useRef(false);
  const writeLock = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setReport(null); setError('');
    getWorkspaceTripBudgets(workspaceId, controller.signal).then(next => {
      if (!controller.signal.aborted) setReport(next);
    }).catch(err => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Falha na consulta.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [workspaceId, attempt]);

  async function save(input: TripBudgetInput) {
    if (!canEdit || loading || !report || writeLock.current) return;
    writeLock.current = true;
    setSaving(true); setError(''); setNotice('');
    try {
      await setWorkspaceTripBudget(workspaceId, input);
      if (mounted.current) {
        setNotice(input.budgetCents === null ? 'Orçamento removido.' : 'Orçamento salvo.');
        setValue(''); setLoading(true); setAttempt(n => n + 1);
      }
    } catch (err) {
      if (mounted.current) {
        setError(err instanceof Error ? err.message : 'Falha ao salvar orçamento.');
        setReport(null);
      }
    } finally {
      writeLock.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  const busy = loading || saving;
  return <section className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4">
    <div className="flex flex-wrap justify-between gap-3">
      <div>
        <h2 className="text-xl font-black flex items-center gap-2"><Wallet size={20} /> Orçamentos por viagem</h2>
        <p className="text-sm text-slate-600">Acompanhe despesas aprovadas e pendentes por nome exato da viagem, período e moeda. Os orçamentos são consultivos e independentes.</p>
      </div>
      <button type="button" disabled={busy} onClick={() => setAttempt(n => n + 1)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold disabled:opacity-50">Atualizar</button>
    </div>
    <div aria-live="polite">
      {loading && <p className="text-sm text-slate-500">Carregando orçamentos...</p>}
      {notice && <p className="text-sm text-emerald-700">{notice}</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
    {report && <>
      {!report.budgets.length && <p className="text-sm text-slate-500">Nenhum orçamento configurado.</p>}
      {report.budgets.map(item => <article key={keyFor(item)} className="rounded-2xl border border-slate-200 p-4 space-y-2">
        <h3 className="font-bold break-all">{item.tripLabel} · {item.currency}</h3>
        <p className="text-xs text-slate-500">{item.start} a {item.end} · {item.receiptCount} comprovantes</p>
        <p className="text-sm">Orçamento: <strong>{format(item.budgetCents, item.currency)}</strong></p>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden" role="img" aria-label={'Comprometido: ' + format(item.committedCents, item.currency)}>
          <div className={'h-full ' + (item.overBudget ? 'bg-amber-600' : 'bg-emerald-600')} style={{ width: Math.max(0, Math.min(100, item.committedCents / item.budgetCents * 100)) + '%' }} />
        </div>
        <div className="grid sm:grid-cols-2 gap-2 text-sm">
          <p>Aprovado: {format(item.approvedCents, item.currency)}</p>
          <p>Pendente: {format(item.pendingCents, item.currency)}</p>
          <p>Rejeitado (não compromete): {format(item.rejectedCents, item.currency)}</p>
          <p>{item.overBudget ? 'Excesso conhecido' : 'Saldo conhecido'}: <strong>{format(Math.abs(item.remainingKnownCents), item.currency)}</strong></p>
        </div>
        {item.incomplete && <p className="text-sm text-amber-800">Análise incompleta: {item.missingAmountCount} comprovante(s) com valor desconhecido.</p>}
        {item.overBudget && <p className="text-sm font-bold text-amber-800">Orçamento excedido pelos valores conhecidos.</p>}
        {canEdit && <div className="flex gap-4 text-sm">
          <button type="button" disabled={busy} className="underline" onClick={() => {
            setTrip(item.tripLabel); setCurrency(item.currency); setStart(item.start); setEnd(item.end); setValue((item.budgetCents / 100).toFixed(2));
          }}>Editar</button>
          <button type="button" disabled={busy} className="text-red-700 underline" onClick={() => {
            if (window.confirm('Remover este orçamento sem alterar despesas?')) void save({ tripLabel: item.tripLabel, currency: item.currency, start: item.start, end: item.end, budgetCents: null });
          }}>Remover</button>
        </div>}
      </article>)}
      {report.hasMore && <p className="text-xs text-slate-500">Exibindo apenas os 100 orçamentos mais recentes.</p>}
      {canEdit && <form className="grid sm:grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4" onSubmit={e => {
        e.preventDefault();
        const cents = parseCents(value);
        const code = currency.trim().toUpperCase();
        if (!trip.trim() || cents === null || !/^[A-Z]{3}$/.test(code) || !start || !end || end < start) {
          setError('Informe viagem, moeda, período e valor positivo sem separador de milhares.'); return;
        }
        const input = { tripLabel: trip.trim(), currency: code, start, end, budgetCents: cents };
        if (report.budgets.some(b => keyFor(b) === keyFor(input)) && !window.confirm('Substituir o orçamento desta viagem e período?')) return;
        void save(input);
      }}>
        <label className="text-sm font-semibold">Nome exato da viagem<input className="block w-full rounded-xl border p-2 mt-1" required maxLength={180} disabled={busy} value={trip} onChange={e => setTrip(e.target.value)} /></label>
        <label className="text-sm font-semibold">Moeda<input className="block w-full rounded-xl border p-2 mt-1" required maxLength={3} disabled={busy} value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())} /></label>
        <label className="text-sm font-semibold">Início<input type="date" className="block w-full rounded-xl border p-2 mt-1" required disabled={busy} value={start} onChange={e => setStart(e.target.value)} /></label>
        <label className="text-sm font-semibold">Fim<input type="date" className="block w-full rounded-xl border p-2 mt-1" required disabled={busy} value={end} onChange={e => setEnd(e.target.value)} /></label>
        <label className="text-sm font-semibold">Orçamento<input className="block w-full rounded-xl border p-2 mt-1" required inputMode="decimal" maxLength={11} placeholder="5000,00" disabled={busy} value={value} onChange={e => setValue(e.target.value)} /></label>
        <button type="submit" disabled={busy} className="rounded-xl bg-slate-950 text-white font-bold py-2 px-4 disabled:opacity-50 self-end">{saving ? 'Salvando...' : 'Salvar orçamento'}</button>
      </form>}
      <p className="text-xs text-slate-500">Usa a data da despesa ou, se ausente, a data de envio. Períodos sobrepostos não devem ser somados. Nenhuma aprovação é alterada.</p>
    </>}
  </section>;
}
