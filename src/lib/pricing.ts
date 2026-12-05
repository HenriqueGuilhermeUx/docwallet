// Espelho do catálogo do backend (docwallet-backend/dw_plans.py).
// A página pública usa estes valores para abrir rápido; o checkout sempre
// recalcula o preço no servidor.

export type PlanId = 'free' | 'pro' | 'team' | 'business';
export type Cycle = 'monthly' | 'annual';

export interface PlanLimits {
  documents: number | null;
  signatures: number | null;
  icp: number | null;
  whatsapp: number | null;
}

export interface PlanInfo {
  id: PlanId;
  name: string;
  tagline: string;
  monthly: number | null; // centavos
  annual: number | null;
  seats: number | null;
  extraSeatMonthly?: number;
  extraSeatAnnual?: number;
  perExtraSeat?: Partial<PlanLimits>;
  limits: PlanLimits;
  workspace: boolean;
}

export const TRIAL_DAYS = 14;

export const PLANS: PlanInfo[] = [
  {
    id: 'free',
    name: 'Grátis',
    tagline: 'Para organizar os documentos da sua vida.',
    monthly: 0,
    annual: 0,
    seats: 1,
    limits: { documents: 50, signatures: 3, icp: 0, whatsapp: 0 },
    workspace: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Para quem trabalha sozinho e resolve tudo pelo celular.',
    monthly: 4990,
    annual: 49900,
    seats: 1,
    limits: { documents: null, signatures: 30, icp: 10, whatsapp: 300 },
    workspace: false,
  },
  {
    id: 'team',
    name: 'Equipe',
    tagline: 'Para a empresa que recebe comprovante e contrato de muita gente.',
    monthly: 9990,
    annual: 99900,
    seats: 5,
    extraSeatMonthly: 1490,
    extraSeatAnnual: 14900,
    perExtraSeat: { signatures: 10, whatsapp: 150 },
    limits: { documents: null, signatures: 100, icp: 40, whatsapp: 1500 },
    workspace: true,
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Para volume alto, integrações, API e número de WhatsApp próprio.',
    monthly: null,
    annual: null,
    seats: null,
    limits: { documents: null, signatures: null, icp: null, whatsapp: null },
    workspace: true,
  },
];

export const PACKS = [
  { id: 'pack_signatures_20', kind: 'signatures', label: '+20 assinaturas eletrônicas', price: 1990 },
  { id: 'pack_icp_10', kind: 'icp', label: '+10 assinaturas ICP-Brasil', price: 990 },
  { id: 'pack_whatsapp_500', kind: 'whatsapp', label: '+500 mensagens de WhatsApp', price: 2990 },
] as const;

export const planById = (id: string) => PLANS.find((p) => p.id === id) || PLANS[0];

export const brl = (cents: number, opts: { cents?: boolean } = {}) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: opts.cents === false ? 0 : 2,
    maximumFractionDigits: opts.cents === false ? 0 : 2,
  }).format(cents / 100);

export const clampSeats = (seats: number) => Math.max(5, Math.min(200, Math.round(seats || 5)));

export const priceFor = (plan: PlanInfo, cycle: Cycle, seats = 5): number | null => {
  const base = cycle === 'monthly' ? plan.monthly : plan.annual;
  if (base == null) return null;
  if (plan.id !== 'team') return base;
  const extra = clampSeats(seats) - (plan.seats || 5);
  return base + extra * ((cycle === 'monthly' ? plan.extraSeatMonthly : plan.extraSeatAnnual) || 0);
};

export const limitsFor = (plan: PlanInfo, seats = 5): PlanLimits => {
  if (plan.id !== 'team') return plan.limits;
  const extra = clampSeats(seats) - (plan.seats || 5);
  const out = { ...plan.limits };
  (Object.keys(plan.perExtraSeat || {}) as (keyof PlanLimits)[]).forEach((k) => {
    const per = plan.perExtraSeat?.[k] || 0;
    if (out[k] != null) out[k] = (out[k] as number) + per * extra;
  });
  return out;
};

export const productId = (plan: PlanId, cycle: Cycle) => `${plan}_${cycle}`;

export const KIND_LABEL: Record<string, string> = {
  documents: 'documentos guardados',
  signatures: 'assinaturas eletrônicas',
  icp: 'assinaturas ICP-Brasil',
  whatsapp: 'mensagens de WhatsApp',
  seats: 'usuários',
};
