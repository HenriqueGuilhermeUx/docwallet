import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { BackendUser } from '../lib/backendSession';
import { validateBackendSession } from '../lib/backendLogin';
import {
  createPlanPixPayment,
  getPayment,
  getPlans,
  getSubscription,
  GrowthPlan,
  Payment,
  Subscription,
} from '../lib/growth';

type Props = {
  user?: BackendUser | null;
  onLogin: () => void;
};

const money = (cents: number | null) => {
  if (cents == null) return 'Sob consulta';
  if (cents === 0) return 'R$ 0';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
};

export function PlansPage({ user, onLogin }: Props) {
  const [plans, setPlans] = useState<GrowthPlan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [workingPlan, setWorkingPlan] = useState<string>('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const catalog = await getPlans();
      setPlans(catalog.plans || []);
      if (user) setSubscription(await getSubscription());
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar os planos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load().catch(() => undefined);
  }, [user?.id]);

  const currentPlan = subscription?.plan || user?.plan || 'free';
  const qrSrc = useMemo(() => {
    const value = payment?.qr_code_image || '';
    if (!value) return '';
    if (value.startsWith('data:') || value.startsWith('http://') || value.startsWith('https://')) return value;
    return `data:image/png;base64,${value}`;
  }, [payment?.qr_code_image]);

  const choose = async (planId: GrowthPlan['id']) => {
    if (planId === 'business') {
      window.location.href = 'mailto:corporate@alternativeventures.com.br?subject=DocWallet%20Business%20-%20Proposta';
      return;
    }
    if (!user) {
      onLogin();
      return;
    }
    if (planId === 'free') return;
    setWorkingPlan(planId);
    setError('');
    try {
      setPayment(await createPlanPixPayment(planId));
    } catch (err: any) {
      setError(err?.message || 'Não foi possível iniciar o pagamento.');
    } finally {
      setWorkingPlan('');
    }
  };

  const refreshPayment = async () => {
    if (!payment) return;
    setWorkingPlan(payment.product_type);
    setError('');
    try {
      const next = await getPayment(payment.id);
      setPayment(next);
      if (next.status === 'paid') {
        await validateBackendSession();
        setSubscription(await getSubscription());
      }
    } catch (err: any) {
      setError(err?.message || 'Não foi possível atualizar o pagamento.');
    } finally {
      setWorkingPlan('');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-white">
            <ArrowLeft size={17} /> Voltar
          </a>
          <div className="max-w-3xl mt-6">
            <div className="inline-flex items-center gap-2 text-indigo-200 text-sm font-bold">
              <Sparkles size={17} /> PLANOS DOCWALLET
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mt-3">Escolha o tamanho da sua operação.</h1>
            <p className="text-slate-300 mt-4 text-lg">
              A tecnologia é a mesma. O plano define quanto do trabalho documental o DocWallet assume com você.
            </p>
            {user && (
              <p className="mt-5 text-sm">
                Plano atual: <span className="font-black text-indigo-300 uppercase">{currentPlan}</span>
                {subscription?.currentPeriodEnd ? ` • válido até ${new Date(subscription.currentPeriodEnd).toLocaleDateString('pt-BR')}` : ''}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {error && <div className="mb-5 rounded-2xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">{error}</div>}

        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-500">
            <Loader2 className="animate-spin mr-2" size={20} /> Carregando planos...
          </div>
        ) : (
          <section className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            {plans.map((plan) => {
              const active = currentPlan === plan.id;
              const highlight = plan.id === 'pro';
              return (
                <article
                  key={plan.id}
                  className={`rounded-3xl border p-6 flex flex-col ${highlight ? 'bg-slate-950 text-white border-slate-950 shadow-xl' : 'bg-white text-slate-950 border-slate-200'}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className={`text-xs font-black uppercase tracking-wide ${highlight ? 'text-indigo-300' : 'text-indigo-600'}`}>{plan.audience}</p>
                      <h2 className="text-2xl font-black mt-1">{plan.name}</h2>
                    </div>
                    {active && (
                      <span className={`text-xs font-black rounded-full px-2.5 py-1 ${highlight ? 'bg-white/10 text-emerald-300' : 'bg-emerald-50 text-emerald-700'}`}>
                        atual
                      </span>
                    )}
                  </div>

                  <div className="mt-5">
                    <span className="text-3xl font-black">{money(plan.amountCents)}</span>
                    {plan.amountCents && <span className={`text-sm ml-1 ${highlight ? 'text-slate-300' : 'text-slate-500'}`}>/mês</span>}
                  </div>

                  <div className="space-y-2 mt-5 flex-1">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 size={17} className={highlight ? 'text-emerald-300 shrink-0 mt-0.5' : 'text-emerald-600 shrink-0 mt-0.5'} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => choose(plan.id)}
                    disabled={active || Boolean(workingPlan)}
                    className={`mt-6 min-h-12 rounded-xl px-4 font-black disabled:opacity-50 ${highlight ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-white'}`}
                  >
                    {active ? 'Seu plano' : workingPlan === plan.id ? 'Gerando Pix...' : plan.id === 'business' ? 'Falar com comercial' : plan.id === 'free' ? 'Plano gratuito' : 'Assinar com Pix'}
                  </button>
                </article>
              );
            })}
          </section>
        )}

        {payment && (
          <section className={`mt-6 rounded-3xl border p-6 ${payment.status === 'paid' ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-slate-200'}`}>
            {payment.status === 'paid' ? (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={28} />
                <div>
                  <h2 className="text-xl font-black text-emerald-950">Plano ativado.</h2>
                  <p className="text-sm text-emerald-800 mt-1">
                    O pagamento foi confirmado diretamente no provedor e o seu plano já foi atualizado.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-[auto_1fr] gap-6 items-center">
                {qrSrc ? (
                  <img src={qrSrc} alt="QR Code Pix" className="w-48 h-48 rounded-2xl border border-slate-200 bg-white object-contain p-2" />
                ) : (
                  <div className="w-48 h-48 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <QrCode size={64} className="text-slate-400" />
                  </div>
                )}
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-indigo-600">Pagamento Pix</p>
                  <h2 className="text-2xl font-black text-slate-950 mt-1">{payment.amount_label}</h2>
                  <p className="text-sm text-slate-500 mt-2">
                    Depois de pagar, o DocWallet consulta a Woovi antes de ativar o plano.
                  </p>

                  {payment.br_code && (
                    <div className="mt-4 flex gap-2">
                      <input value={payment.br_code} readOnly className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(payment.br_code || '').catch(() => undefined)}
                        className="w-11 rounded-xl border border-slate-200 flex items-center justify-center"
                        aria-label="Copiar Pix"
                      >
                        <Copy size={17} />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mt-4">
                    {payment.payment_link_url && (
                      <a
                        href={payment.payment_link_url}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-11 px-4 rounded-xl bg-indigo-600 text-white font-bold inline-flex items-center justify-center"
                      >
                        Abrir pagamento
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={refreshPayment}
                      disabled={Boolean(workingPlan)}
                      className="min-h-11 px-4 rounded-xl bg-slate-950 text-white font-bold inline-flex items-center gap-2 disabled:opacity-50"
                    >
                      <RefreshCw size={16} /> Já paguei — verificar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <p className="text-xs text-slate-500 text-center mt-6">
          Nesta primeira versão, Pro e Equipe são renovados mensalmente por Pix. A renovação automática entra quando o provedor recorrente estiver conectado.
        </p>
      </div>
    </main>
  );
}
