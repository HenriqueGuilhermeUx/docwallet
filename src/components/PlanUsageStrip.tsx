import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { getPlanUsage, PlanUsage } from '../lib/growth';

const SOURCE_LABEL: Record<string, string> = {
  trial: 'teste grátis',
  legacy_grace: 'cortesia de lançamento',
  team_member: 'pela sua empresa',
};

const daysLeft = (iso: string | null) => {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - Date.now();
  return ms > 0 ? Math.ceil(ms / 86400000) : 0;
};

function Meter({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  if (limit === 0) return null;
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const tone = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-indigo-600';
  return (
    <div className="min-w-[140px] flex-1">
      <div className="flex justify-between gap-2 text-xs text-slate-500">
        <span>{label}</span>
        <span className="font-bold text-slate-800 tabular-nums">{limit == null ? used : `${used}/${limit}`}</span>
      </div>
      {limit != null && (
        <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full ${tone}`} style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

// Faixa do plano na tela inicial: qual plano, quanto falta, quanto já usou.
export function PlanUsageStrip() {
  const [usage, setUsage] = useState<PlanUsage | null>(null);

  useEffect(() => {
    getPlanUsage().then(setUsage).catch(() => setUsage(null));
  }, []);

  if (!usage || usage.plan === 'partner') return null;
  const left = daysLeft(usage.until);
  const native = Capacitor.isNativePlatform();
  const ending = left != null && left <= 5;
  const source = SOURCE_LABEL[usage.source];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
    <section className={`rounded-2xl border px-4 py-3 bg-white ${ending ? 'border-amber-300' : 'border-slate-200'}`} aria-label="Seu plano">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="min-w-[180px]">
          <p className="text-sm font-black text-slate-950">
            Plano {usage.planName}
            {source && <span className="font-semibold text-slate-500">, {source}</span>}
          </p>
          {left != null && (
            <p className={`text-xs ${ending ? 'text-amber-700 font-bold' : 'text-slate-500'}`}>
              {left === 0 ? 'Termina hoje' : `Faltam ${left} dia${left > 1 ? 's' : ''}`}
            </p>
          )}
        </div>
        <Meter label="Assinaturas" used={usage.usage.signatures} limit={usage.limits.signatures} />
        <Meter label="ICP-Brasil" used={usage.usage.icp} limit={usage.limits.icp} />
        <Meter label="WhatsApp" used={usage.usage.whatsapp} limit={usage.limits.whatsapp} />
        {usage.limits.documents != null && <Meter label="Documentos" used={usage.usage.documents} limit={usage.limits.documents} />}
        {!native && usage.isAccountOwner && (
          <a href="/planos" className="ml-auto min-h-10 px-4 rounded-xl bg-slate-950 text-white text-sm font-bold grid place-items-center">
            {usage.plan === 'free' || ending ? 'Escolher plano' : 'Ver plano'}
          </a>
        )}
      </div>
    </section>
    </div>
  );
}
