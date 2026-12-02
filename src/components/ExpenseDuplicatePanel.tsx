import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { ExpenseDuplicateReport, getWorkspaceExpenseDuplicates } from '../lib/workspaces';

const statusLabels: Record<string, string> = {
  approved: 'Aprovada', rejected: 'Rejeitada', submitted: 'Enviada', needs_review: 'Revisar',
};

function amount(cents: number | null, currency: string) {
  if (cents == null) return 'Valor não identificado';
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100);
  } catch {
    return currency + ' ' + (cents / 100).toFixed(2);
  }
}

export function ExpenseDuplicatePanel({ workspaceId }: { workspaceId: string }) {
  const [attempt, setAttempt] = useState(0);
  const [report, setReport] = useState<ExpenseDuplicateReport | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!attempt) return;
    const controller = new AbortController();
    setBusy(true);
    setReport(null);
    setError('');
    getWorkspaceExpenseDuplicates(workspaceId, controller.signal)
      .then(value => { if (!controller.signal.aborted) setReport(value); })
      .catch(err => {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Não foi possível consultar.');
      })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [workspaceId, attempt]);

  return (
    <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950 flex items-center gap-2">
            <AlertTriangle size={20} className="text-amber-600" /> Possíveis comprovantes duplicados
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Consulta arquivos de conteúdo idêntico enviados explicitamente a esta empresa.
            Um alerta não comprova fraude e não altera o status das despesas.
          </p>
        </div>
        <button type="button" disabled={busy} onClick={() => setAttempt(value => value + 1)}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 disabled:opacity-50">
          {busy ? <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" /> Consultando</span> : 'Consultar duplicidades'}
        </button>
      </div>
      <div aria-live="polite">
        {error && <p className="text-sm text-slate-600">{error}</p>}
        {report && !report.groups.length && (
          <p className="text-sm text-emerald-800">Nenhum arquivo de conteúdo idêntico encontrado. Isso não descarta outros tipos de duplicidade.</p>
        )}
        {report && report.groups.length > 0 && (
          <div className="space-y-3">
            {report.groups.map((group, index) => (
              <div key={group.receipts[0]?.expenseId || index} className="rounded-2xl border border-amber-200 p-4">
                <p className="font-bold text-slate-950">{group.matchCount} comprovantes com conteúdo idêntico</p>
                <ul className="divide-y divide-slate-100 mt-2">
                  {group.receipts.map(receipt => (
                    <li key={receipt.expenseId} className="py-2 text-sm text-slate-700">
                      <p className="font-semibold break-all">{receipt.documentName || 'Comprovante'}</p>
                      <p>{amount(receipt.amountCents, receipt.currency)} · {statusLabels[receipt.status] || 'Status desconhecido'}</p>
                      <p className="text-xs break-all text-slate-500">Referência: {receipt.expenseId}</p>
                    </li>
                  ))}
                </ul>
                {group.matchCount > group.receipts.length && <p className="text-xs text-slate-500">Exibindo apenas parte dos comprovantes deste grupo.</p>}
              </div>
            ))}
            {report.hasMore && <p className="text-xs text-slate-500">Há outros grupos além dos exibidos.</p>}
            <p className="text-xs text-slate-500">Compare os comprovantes na lista de despesas antes de decidir sobre a aprovação.</p>
          </div>
        )}
      </div>
    </section>
  );
}
