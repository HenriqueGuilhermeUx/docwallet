import { useEffect, useRef, useState } from 'react';
import { getWorkspaceExpenseReport, ExpenseReportGroup, WorkspaceExpenseReport } from '../lib/workspaces';

const labels: Record<ExpenseReportGroup, string> = {
  trip: 'Viagem / projeto',
  employee: 'Funcionário',
  costCenter: 'Centro de custo',
  category: 'Categoria',
};

const localDate = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

const money = (cents: number, currency: string) => {
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100);
  } catch {
    return currency + ' ' + (cents / 100).toFixed(2);
  }
};

// Escape spreadsheet formula prefixes in user-controlled labels, including
// leading whitespace/control characters; quote semicolons, quotes and newlines.
const csvCell = (value: string | number) => {
  let text = String(value);
  if (typeof value === 'string' && /^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
};

export function ExpenseReportPanel({ workspaceId, canReview }: { workspaceId: string; canReview: boolean }) {
  const [start, setStart] = useState(() => localDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [end, setEnd] = useState(() => localDate(new Date()));
  const [groupBy, setGroupBy] = useState<ExpenseReportGroup>('trip');
  const [report, setReport] = useState<WorkspaceExpenseReport | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => active.current?.abort(), []);
  const clear = () => {
    active.current?.abort();
    active.current = null;
    setReport(null);
    setError('');
    setBusy(false);
  };
  const generate = async () => {
    clear();
    if (!start || !end || start > end || (Date.parse(end) - Date.parse(start)) / 86400000 > 365) {
      setError('Informe um período válido de até 366 dias.');
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    try {
      const data = await getWorkspaceExpenseReport(workspaceId, { start, end, groupBy }, controller.signal);
      if (active.current === controller && !controller.signal.aborted) setReport(data);
    } catch (err) {
      if (active.current === controller && !controller.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Não foi possível gerar o relatório.');
      }
    } finally {
      if (active.current === controller && !controller.signal.aborted) {
        active.current = null;
        setBusy(false);
      }
    }
  };

  const exportCsv = () => {
    if (!report) return;
    const header = ['Início', 'Fim', 'Agrupamento', 'Grupo', 'Moeda', 'Comprovantes', 'Sem valor', 'Para revisar', 'Enviados', 'Aprovados', 'Rejeitados', 'Valor aprovado', 'Valor pendente', 'Valor rejeitado'];
    const decimal = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');
    const rows = report.groups.map(row => [
      report.start, report.end, labels[report.groupBy], row.label, row.currency,
      row.receiptCount, row.missingAmountCount, row.needsReviewCount,
      row.submittedCount, row.approvedCount, row.rejectedCount,
      decimal(row.approvedCents), decimal(row.pendingCents), decimal(row.rejectedCents),
    ]);
    const csv = [header, ...rows].map(row => row.map(csvCell).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'docwallet-despesas-' + report.start + '-a-' + report.end + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4" aria-label="Relatório de despesas">
      <div>
        <h2 className="text-xl font-black text-slate-950">Prestação de contas por período</h2>
        <p className="text-sm text-slate-500 mt-1">{canReview ? 'Consolide os gastos da empresa.' : 'Consulte apenas suas despesas.'} Valores separados por moeda e situação.</p>
      </div>
      <form className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end" onSubmit={e => { e.preventDefault(); void generate(); }}>
        <label className="text-sm font-bold text-slate-700">De
          <input type="date" required value={start} max={end} onChange={e => { clear(); setStart(e.target.value); }} className="block w-full mt-1 border rounded-xl p-2 font-normal" />
        </label>
        <label className="text-sm font-bold text-slate-700">Até
          <input type="date" required value={end} min={start} onChange={e => { clear(); setEnd(e.target.value); }} className="block w-full mt-1 border rounded-xl p-2 font-normal" />
        </label>
        <label className="text-sm font-bold text-slate-700">Agrupar por
          <select value={groupBy} onChange={e => { clear(); setGroupBy(e.target.value as ExpenseReportGroup); }} className="block w-full mt-1 border rounded-xl p-2 font-normal">
            {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <button type="submit" disabled={busy} className="rounded-xl bg-indigo-600 text-white px-4 py-2 font-bold disabled:opacity-50">{busy ? 'Gerando...' : 'Gerar relatório'}</button>
      </form>
      <p className="text-xs text-slate-500">Usamos a data da despesa ou, quando ausente, a data do envio. Valores pendentes ainda não representam reembolsos aprovados.</p>
      {error && <p role="alert" className="text-sm text-amber-800 bg-amber-50 rounded-xl p-3">{error}</p>}
      {report && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <p className="text-sm text-slate-600">Período: {report.start} a {report.end}</p>
            <button type="button" onClick={exportCsv} disabled={!report.groups.length} className="border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold disabled:opacity-50">Exportar CSV (Excel)</button>
          </div>
          {report.totalsByCurrency.map(total => (
            <div key={total.currency} className="rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-black text-slate-700">{total.currency} • {total.receiptCount} comprovantes</p>
              <div className="grid sm:grid-cols-3 gap-3 mt-3">
                <div><p className="text-xs text-slate-500">Aprovado</p><p className="font-bold text-emerald-700">{money(total.approvedCents, total.currency)}</p></div>
                <div><p className="text-xs text-slate-500">Pendente</p><p className="font-bold text-amber-700">{money(total.pendingCents, total.currency)}</p></div>
                <div><p className="text-xs text-slate-500">Rejeitado</p><p className="font-bold text-red-700">{money(total.rejectedCents, total.currency)}</p></div>
              </div>
              <p className="text-xs text-slate-500 mt-3">{total.needsReviewCount} para revisar • {total.missingAmountCount} sem valor</p>
            </div>
          ))}
          {!report.groups.length ? <p className="text-sm text-slate-500">Nenhuma despesa neste período.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="text-xs text-slate-500 bg-slate-50"><tr>{[labels[report.groupBy], 'Moeda', 'Itens', 'Aprovado', 'Pendente', 'Rejeitado', 'Sem valor'].map(label => <th scope="col" key={label} className="p-3">{label}</th>)}</tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {report.groups.map(row => <tr key={JSON.stringify([row.groupKey, row.currency])}>
                    <th scope="row" className="p-3 text-slate-800 font-semibold whitespace-normal min-w-[120px]">{row.label}</th>
                    <td className="p-3">{row.currency}</td><td className="p-3">{row.receiptCount}</td>
                    <td className="p-3">{money(row.approvedCents, row.currency)}</td>
                    <td className="p-3">{money(row.pendingCents, row.currency)}</td>
                    <td className="p-3">{money(row.rejectedCents, row.currency)}</td>
                    <td className="p-3">{row.missingAmountCount}</td>
                  </tr>)}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
