import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Loader2, Minus, Plus, QrCode, RefreshCw } from 'lucide-react';
import { BackendUser } from '../lib/backendSession';
import { validateBackendSession } from '../lib/backendLogin';
import { createPlanPixPayment, getPayment, getPlanUsage, Payment, PlanUsage } from '../lib/growth';
import {
  brl,
  clampSeats,
  Cycle,
  KIND_LABEL,
  limitsFor,
  PACKS,
  PlanInfo,
  PLANS,
  priceFor,
  productId,
  TRIAL_DAYS,
} from '../lib/pricing';

type Props = {
  user?: BackendUser | null;
  onLogin: () => void;
};

const SOURCE_TEXT: Record<string, string> = {
  paid: 'pago',
  trial: `teste grátis de ${TRIAL_DAYS} dias`,
  legacy_grace: 'cortesia de lançamento para quem já usava o DocWallet',
  team_member: 'liberado pela sua empresa',
  manual: 'liberado pela equipe DocWallet',
};

const limitText = (v: number | null, unit: string) => (v == null ? `${unit} sem franquia` : v === 0 ? null : `${v.toLocaleString('pt-BR')} ${unit}`);

export function PlansPage({ user, onLogin }: Props) {
  const params = new URLSearchParams(window.location.search);
  const [cycle, setCycle] = useState<Cycle>('monthly');
  const [seats, setSeats] = useState(5);
  const [usage, setUsage] = useState<PlanUsage | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [working, setWorking] = useState('');
  const [error, setError] = useState('');
  const focusPlanRaw = params.get('plano');
  const focusPlan =
    focusPlanRaw === 'team_plus' || focusPlanRaw === 'empresa_plus'
      ? 'plus'
      : focusPlanRaw;
  const focusPack = params.get('pacote');

  const loadUsage = async () => {
    if (!user) return;
    try {
      setUsage(await getPlanUsage());
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar seu plano.');
    }
  };

  useEffect(() => {
    loadUsage();
  }, [user?.id]);

  useEffect(() => {
    if (usage?.limits.seats && usage.plan === 'team') setSeats(clampSeats(Math.max(usage.limits.seats, usage.usage.seats)));
  }, [usage?.plan]);

  useEffect(() => {
    const id = focusPack ? 'pacotes' : focusPlan ? `plano-${focusPlan}` : '';
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200);
  }, []);

  const qrSrc = useMemo(() => {
    const value = payment?.qr_code_image || '';
    if (!value) return '';
    if (value.startsWith('data:') || value.startsWith('http')) return value;
    return `data:image/png;base64,${value}`;
  }, [payment?.qr_code_image]);

  const checkout = async (product: string, withSeats?: number) => {
    if (!user) {
      onLogin();
      return;
    }
    setWorking(product);
    setError('');
    try {
      setPayment(await createPlanPixPayment(product, withSeats));
      setTimeout(() => document.getElementById('pix')?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível gerar o Pix.');
    } finally {
      setWorking('');
    }
  };

  const refreshPayment = async () => {
    if (!payment) return;
    setWorking('refresh');
    setError('');
    try {
      const next = await getPayment(payment.id);
      setPayment(next);
      if (next.status === 'paid') {
        await validateBackendSession();
        await loadUsage();
      }
    } catch (err: any) {
      setError(err?.message || 'Não foi possível consultar o pagamento.');
    } finally {
      setWorking('');
    }
  };

  const current = usage?.plan;
  const owner = usage ? usage.isAccountOwner : true;

  const planButton = (p: PlanInfo) => {
    if (p.id === 'business') {
      return (
        <a href="mailto:corporate@alternativeventures.com.br?subject=DocWallet%20Business" className="min-h-12 rounded-xl border-2 border-slate-950 font-bold grid place-items-center">
          Falar com a gente
        </a>
      );
    }
    if (p.id === 'free') {
      return <p className="min-h-12 grid place-items-center text-sm text-slate-500">{current === 'free' ? 'Seu plano atual' : 'Sempre disponível'}</p>;
    }
    const product = productId(p.id, cycle);
    const paidSame = current === p.id && usage?.source === 'paid';
    const label = !user ? `Testar ${TRIAL_DAYS} dias grátis` : paidSame ? 'Renovar com Pix' : 'Assinar com Pix';
    return (
      <button
        type="button"
        onClick={() => checkout(product, p.id === 'team' ? seats : undefined)}
        disabled={Boolean(working) || !owner}
        className={`min-h-12 rounded-xl font-bold disabled:opacity-50 ${p.id === 'team' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-white'}`}
      >
        {working === product ? 'Gerando Pix...' : label}
      </button>
    );
  };

  return (
    <main className="min-h-screen bg-[#f5f6f2]">
      <section className="max-w-6xl mx-auto px-4 pt-8 pb-6">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-950">
          <ArrowLeft size={17} /> Voltar
        </a>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-950 mt-5">Planos</h1>

        {usage && (
          <div className="mt-5 rounded-2xl bg-white border border-slate-200 p-5 max-w-3xl">
            <p className="font-black text-slate-950">
              Você está no plano {usage.planName}
              {SOURCE_TEXT[usage.source] && <span className="font-semibold text-slate-500">, {SOURCE_TEXT[usage.source]}</span>}
            </p>
            {usage.until && (
              <p className="text-sm text-slate-600 mt-1">Válido até {new Date(usage.until).toLocaleDateString('pt-BR')}.</p>
            )}
            {!owner && <p className="text-sm text-slate-600 mt-1">Quem cuida do plano é o dono da sua empresa no DocWallet.</p>}
            <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-slate-700">
              {(['signatures', 'icp', 'whatsapp'] as const).map((k) =>
                usage.limits[k] === 0 ? null : (
                  <li key={k} className="flex justify-between gap-3">
                    <span>{KIND_LABEL[k]} neste mês</span>
                    <span className="font-bold tabular-nums">
                      {usage.usage[k]}{usage.limits[k] != null ? ` de ${usage.limits[k]}` : ''}
                      {usage.credits[k] ? ` (+${usage.credits[k]} extras)` : ''}
                    </span>
                  </li>
                ),
              )}
              {usage.limits.documents != null && (
                <li className="flex justify-between gap-3"><span>documentos guardados</span><span className="font-bold tabular-nums">{usage.usage.documents} de {usage.limits.documents}</span></li>
              )}
              {(usage.plan === 'team' || usage.plan === 'plus') && (
                <li className="flex justify-between gap-3"><span>usuários</span><span className="font-bold tabular-nums">{usage.usage.seats} de {usage.limits.seats}</span></li>
              )}
            </ul>
          </div>
        )}
      </section>

      <div className="max-w-6xl mx-auto px-4 pb-16">
        {error && <div className="mb-5 rounded-2xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">{error}</div>}

        <div className="inline-flex p-1 rounded-full bg-[#e3e5dd]" role="group" aria-label="Forma de pagamento">
          {(['monthly', 'annual'] as Cycle[]).map((c) => (
            <button key={c} type="button" aria-pressed={cycle === c} onClick={() => setCycle(c)}
              className={`min-h-10 px-4 rounded-full font-bold text-sm ${cycle === c ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'}`}>
              {c === 'monthly' ? 'Mensal' : 'Anual, 2 meses grátis'}
            </button>
          ))}
        </div>

        <section className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {PLANS.map((p) => {
            const price = priceFor(p, cycle, seats);
            const limits = limitsFor(p, seats);
            const isCurrent = current === p.id;
            const focused = focusPlan === p.id;
            return (
              <article id={`plano-${p.id}`} key={p.id}
                className={`rounded-3xl p-6 flex flex-col bg-white ${p.id === 'team' || focused ? 'border-2 border-indigo-600' : 'border border-slate-200'}`}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-2xl font-black text-slate-950">{p.name}</h2>
                  {isCurrent && <span className="text-xs font-bold rounded-full px-2.5 py-1 bg-emerald-50 text-emerald-700">atual</span>}
                </div>
                <p className="text-sm text-slate-600 mt-1 min-h-[40px]">{p.tagline}</p>
                <div className="mt-4">
                  {price == null ? (
                    <p className="text-3xl font-black">Sob consulta</p>
                  ) : price === 0 ? (
                    <p className="text-3xl font-black">R$ 0</p>
                  ) : (
                    <>
                      <p className="text-3xl font-black">{brl(cycle === 'annual' ? Math.round(price / 12) : price)}<span className="text-sm font-semibold text-slate-500"> /mês</span></p>
                      {cycle === 'annual' && <p className="text-xs text-slate-500">{brl(price)} por ano</p>}
                    </>
                  )}
                </div>

                {p.id === 'team' && (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-sm text-slate-600">Usuários</span>
                    <div className="inline-flex items-center rounded-full border border-slate-200">
                      <button type="button" className="w-9 h-9 grid place-items-center disabled:opacity-30" disabled={seats <= 5} onClick={() => setSeats(clampSeats(seats - 1))} aria-label="Menos um usuário"><Minus size={15} /></button>
                      <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">{seats}</span>
                      <button type="button" className="w-9 h-9 grid place-items-center" onClick={() => setSeats(clampSeats(seats + 1))} aria-label="Mais um usuário"><Plus size={15} /></button>
                    </div>
                  </div>
                )}

                <ul className="space-y-2 mt-5 flex-1 text-sm text-slate-800">
                  {[
                    p.limits.documents == null ? 'Documentos sem limite' : `Até ${p.limits.documents} documentos`,
                    limitText(limits.signatures, 'assinaturas por mês'),
                    limitText(limits.icp, 'assinaturas ICP-Brasil por mês'),
                    limits.whatsapp === 0 ? null : limits.whatsapp == null ? 'WhatsApp com número próprio' : `WhatsApp: ${limits.whatsapp.toLocaleString('pt-BR')} mensagens por mês`,
                    p.workspace ? 'Equipe, despesas e aprovação' : null,
                    'Leitura e organização de PDF e foto',
                    'Pendências e vencimentos no painel',
                  ].filter(Boolean).map((f) => (
                    <li key={f as string} className="flex gap-2"><Check size={17} className="text-emerald-600 shrink-0 mt-0.5" />{f}</li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-col">{planButton(p)}</div>
              </article>
            );
          })}
        </section>

        <section id="pacotes" className="mt-10">
          <h2 className="text-2xl font-black text-slate-950">Pacotes extras</h2>
          <p className="text-sm text-slate-600 mt-1">Para quando a franquia do mês acabar. Assinaturas e WhatsApp ficam na conta até serem usados; o pacote de documentos é mensal.</p>
          <div className="mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {PACKS.map((pack) => (
              <div key={pack.id} className={`rounded-2xl bg-white p-5 flex flex-col gap-3 ${focusPack === pack.id ? 'border-2 border-indigo-600' : 'border border-slate-200'}`}>
                <p className="font-bold text-slate-950">{pack.label}</p>
                <p className="text-2xl font-black">{brl(pack.price)}</p>
                <button type="button" onClick={() => checkout(pack.id)} disabled={Boolean(working) || !user || current === 'free' || !owner}
                  className="min-h-11 rounded-xl border-2 border-slate-950 font-bold disabled:opacity-40">
                  {working === pack.id ? 'Gerando Pix...' : 'Comprar com Pix'}
                </button>
              </div>
            ))}
          </div>
          {current === 'free' && <p className="text-xs text-slate-500 mt-2">Pacotes são para os planos Autônomo, Empresa e Empresa Plus.</p>}
        </section>

        {payment && (
          <section id="pix" className={`mt-8 rounded-3xl border p-6 ${payment.status === 'paid' ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-slate-200'}`}>
            {payment.status === 'paid' ? (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={28} />
                <div>
                  <h2 className="text-xl font-black text-emerald-950">Pagamento confirmado.</h2>
                  <p className="text-sm text-emerald-800 mt-1">Seu plano ou pacote já está ativo.</p>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-[auto_1fr] gap-6 items-center">
                {qrSrc ? (
                  <img src={qrSrc} alt="QR Code do Pix" className="w-48 h-48 rounded-2xl border border-slate-200 bg-white object-contain p-2" />
                ) : (
                  <div className="w-48 h-48 rounded-2xl bg-slate-100 grid place-items-center"><QrCode size={64} className="text-slate-400" /></div>
                )}
                <div>
                  <p className="text-sm text-slate-600">Pix de</p>
                  <h2 className="text-3xl font-black text-slate-950">{payment.amount_label}</h2>
                  <p className="text-sm text-slate-500 mt-2">Pague pelo app do seu banco. Depois, toque em "Já paguei".</p>
                  {payment.br_code && (
                    <div className="mt-4 flex gap-2">
                      <input value={payment.br_code} readOnly aria-label="Código Pix copia e cola" className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                      <button type="button" onClick={() => navigator.clipboard.writeText(payment.br_code || '').catch(() => undefined)}
                        className="w-11 rounded-xl border border-slate-200 grid place-items-center" aria-label="Copiar código Pix"><Copy size={17} /></button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 mt-4">
                    {payment.payment_link_url && (
                      <a href={payment.payment_link_url} target="_blank" rel="noreferrer" className="min-h-11 px-4 rounded-xl bg-indigo-600 text-white font-bold grid place-items-center">Abrir página do Pix</a>
                    )}
                    <button type="button" onClick={refreshPayment} disabled={Boolean(working)}
                      className="min-h-11 px-4 rounded-xl bg-slate-950 text-white font-bold inline-flex items-center gap-2 disabled:opacity-50">
                      {working === 'refresh' ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Já paguei
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <p className="text-xs text-slate-500 mt-8">
          Pagamento por Pix. Renovar o mesmo plano soma ao período que falta; trocar de plano vale na hora. Mensagens de WhatsApp contam nos dois sentidos.
        </p>
      </div>
    </main>
  );
}
