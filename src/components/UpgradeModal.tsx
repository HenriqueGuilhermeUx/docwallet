import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { PLAN_LIMIT_EVENT, PlanLimitInfo } from '../lib/planLimit';
import { PACKS, brl, planById } from '../lib/pricing';

// Aparece em qualquer tela quando a API responde "limite do plano".
export function UpgradeModal() {
  const [info, setInfo] = useState<PlanLimitInfo | null>(null);

  useEffect(() => {
    const handler = (event: Event) => setInfo((event as CustomEvent<PlanLimitInfo>).detail);
    window.addEventListener(PLAN_LIMIT_EVENT, handler);
    return () => window.removeEventListener(PLAN_LIMIT_EVENT, handler);
  }, []);

  useEffect(() => {
    if (!info) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setInfo(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [info]);

  if (!info) return null;

  // No app Android a contratação fica no site (regra da loja).
  const native = Capacitor.isNativePlatform();
  const pack = info.pack ? PACKS.find((p) => p.id === info.pack) : null;
  const target = info.upgradeTo ? planById(info.upgradeTo) : null;
  const showUsage = info.limit != null && info.used != null;

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/50 flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="upgrade-title">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="upgrade-title" className="text-xl font-black text-slate-950">
            {showUsage ? `Limite do plano ${info.planName}` : `Isso faz parte de outro plano`}
          </h2>
          <button type="button" onClick={() => setInfo(null)} className="w-10 h-10 -mr-2 -mt-2 rounded-full grid place-items-center hover:bg-slate-100" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        <p className="text-slate-600 mt-2">{info.message}</p>

        {showUsage && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-slate-600">
              <span>{info.label}</span>
              <span className="font-bold tabular-nums">{info.used} de {info.limit}</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-indigo-600" style={{ width: '100%' }} />
            </div>
          </div>
        )}

        {native ? (
          <p className="mt-5 text-sm text-slate-500">Planos e pacotes são contratados no site do DocWallet, com a mesma conta.</p>
        ) : (
          <div className="mt-6 flex flex-col gap-2">
            {target && (
              <a href={`/planos?plano=${target.id}`} className="min-h-12 rounded-xl bg-indigo-600 text-white font-bold grid place-items-center px-4">
                {target.id === 'business' ? 'Falar sobre o Business' : `Mudar para o ${target.name}`}
              </a>
            )}
            {pack && (
              <a href={`/planos?pacote=${pack.id}`} className="min-h-12 rounded-xl border border-slate-200 font-bold text-slate-900 grid place-items-center px-4">
                Comprar {pack.label.replace('+', '')} por {brl(pack.price)}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
