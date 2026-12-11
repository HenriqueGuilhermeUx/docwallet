// Catálogo público de planos do DocWallet (reprecificação aprovada em
// 11/12/2026: eixo documentos ativos + usuários, ICP como franquia).
//
// Compatibilidade: os códigos legados `pro` (hoje "Autônomo") e `team`
// (hoje "Empresa") foram mantidos para não quebrar checkout, assinaturas
// existentes nem o backend. Rodada 2 (conferido com a PR #41 do backend):
// o id do Empresa Plus no backend é `plus` (produto `plus_monthly`/
// `plus_annual`), NÃO `team_plus` — usar `team_plus` geraria produto
// inválido no checkout. O pacote `pack_documents_1000` existe no backend
// (#41) com o mesmo id/preço daqui. Checkout do Plus só vale depois de a
// #41 mergear/deployar; antes disso o Pix retorna erro tratado.
// O checkout sempre recalcula o preço no servidor.

export type PlanId = 'free' | 'pro' | 'team' | 'plus' | 'business';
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
  annual: number | null; // centavos (10x o mensal)
  seats: number | null;
  extraSeatMonthly?: number;
  extraSeatAnnual?: number;
  perExtraSeat?: Partial<PlanLimits>;
  limits: PlanLimits;
  workspace: boolean;
  featured?: boolean;
}

export const TRIAL_DAYS = 14;

export const PLANS: PlanInfo[] = [
  {
    id: 'free',
    name: 'Grátis',
    tagline: 'Para conhecer e guardar os primeiros documentos.',
    monthly: 0,
    annual: 0,
    seats: 1,
    limits: { documents: 50, signatures: 3, icp: 0, whatsapp: 0 },
    workspace: false,
  },
  {
    id: 'pro',
    name: 'Autônomo',
    tagline: 'Para quem trabalha sozinho e recebe documento pelo WhatsApp.',
    monthly: 4990,
    annual: 49900,
    seats: 1,
    limits: { documents: 500, signatures: 30, icp: 10, whatsapp: 300 },
    workspace: false,
  },
  {
    id: 'team',
    name: 'Empresa',
    tagline: 'Para a empresa que recebe comprovante e contrato de muita gente.',
    monthly: 9990,
    annual: 99900,
    seats: 5,
    extraSeatMonthly: 1490,
    extraSeatAnnual: 14900,
    perExtraSeat: { signatures: 10, whatsapp: 150 },
    // ICP 25/mês para clientes novos (antes 40 no antigo Equipe);
    // quem já assinava mantém a franquia anterior (grandfather no backend).
    limits: { documents: 2000, signatures: 100, icp: 25, whatsapp: 1500 },
    workspace: true,
    featured: true,
  },
  {
    id: 'plus',
    name: 'Empresa Plus',
    tagline: 'Para operação maior, com mais gente mandando documento todo dia.',
    monthly: 19990,
    annual: 199900,
    seats: 15,
    // Franquias conferidas com o backend #41: 300 eletrônicas/mês.
    // Backend aceita usuário extra no Plus (+R$ 14,90); o front vende
    // os 15 incluídos por ora (seletor de assentos só no Empresa).
    limits: { documents: 10000, signatures: 300, icp: 60, whatsapp: 4000 },
    workspace: true,
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Para volume alto, integrações e condições sob medida.',
    monthly: null,
    annual: null,
    seats: null,
    limits: { documents: null, signatures: null, icp: null, whatsapp: null },
    workspace: true,
  },
];

export const PACKS = [
  { id: 'pack_icp_10', kind: 'icp', label: '+10 assinaturas ICP-Brasil', price: 990, note: 'não vence' },
  { id: 'pack_documents_1000', kind: 'documents', label: '+1.000 documentos ativos', price: 1990, note: 'por mês' },
  { id: 'pack_signatures_20', kind: 'signatures', label: '+20 assinaturas eletrônicas', price: 1990, note: 'não vence' },
  { id: 'pack_whatsapp_500', kind: 'whatsapp', label: '+500 mensagens de WhatsApp', price: 2990, note: 'não vence' },
] as const;

// Apelidos dos nomes novos/legados -> código do plano.
const PLAN_ALIASES: Record<string, PlanId> = {
  autonomo: 'pro',
  empresa: 'team',
  equipe: 'team',
  empresa_plus: 'plus',
  team_plus: 'plus',
};

export const planById = (id: string) =>
  PLANS.find((p) => p.id === id || p.id === PLAN_ALIASES[id]) || PLANS[0];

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
