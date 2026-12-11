import { requireApiUrl } from './apiBase';
import { authExpiredMessage, handleAuthFailure, readSession } from './backendSession';

const authHeaders = (json = false) => {
  const token = readSession();
  if (!token) throw new Error(authExpiredMessage);
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
};

const parse = async <T>(response: Response, fallback: string): Promise<T> => {
  const text = await response.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text };
  }
  if (response.status === 401) throw new Error(handleAuthFailure(401));
  if (response.status === 403) throw new Error(data.error || handleAuthFailure(403));
  if (!response.ok || data.success === false) throw new Error(data.error || fallback);
  return data as T;
};

export type SegmentId =
  | 'individual'
  | 'real_estate'
  | 'dental'
  | 'accounting'
  | 'legal'
  | 'hr'
  | 'services'
  | 'other';

export interface SegmentOption {
  id: SegmentId;
  label: string;
  contextLabel: string;
  welcome: string;
  examples: string[];
}

export interface GrowthProfile {
  userId: string;
  profession?: SegmentId | null;
  organizationName?: string | null;
  usageMode: 'personal' | 'professional' | 'team';
  phoneLinked: boolean;
  phoneMasked?: string | null;
  onboardingCompleted: boolean;
  experience: Omit<SegmentOption, 'id'>;
  updatedAt?: string | null;
}

export interface GrowthPlan {
  id: 'free' | 'pro' | 'team' | 'business';
  name: string;
  amountCents: number | null;
  audience: string;
  features: string[];
}

export interface Subscription {
  plan: string;
  status: string;
  provider?: string | null;
  providerRef?: string | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
}

export interface WhatsAppStatus {
  configured: boolean;
  businessDisplayNumber?: string | null;
  phoneLinked: boolean;
  phoneMasked?: string | null;
  graphVersion?: string;
}

export interface Payment {
  id: string;
  product_type: string;
  method: string;
  amount_cents: number;
  amount_label: string;
  currency: string;
  status: string;
  provider?: string | null;
  provider_ref?: string | null;
  br_code?: string | null;
  qr_code_image?: string | null;
  payment_link_url?: string | null;
  correlation_id?: string | null;
  tx_id?: string | null;
  created_at?: string | null;
}

export const getOnboardingOptions = async (): Promise<SegmentOption[]> => {
  const response = await fetch(`${requireApiUrl()}/api/onboarding/options`);
  const data = await parse<{ segments: SegmentOption[] }>(response, 'Erro ao carregar opções.');
  return data.segments || [];
};

export const getGrowthProfile = async (): Promise<GrowthProfile> => {
  const response = await fetch(`${requireApiUrl()}/api/profile`, { headers: authHeaders() });
  const data = await parse<{ profile: GrowthProfile }>(response, 'Erro ao carregar perfil.');
  return data.profile;
};

export const saveGrowthProfile = async (payload: {
  profession: SegmentId;
  organizationName?: string;
  usageMode?: 'personal' | 'professional' | 'team';
}): Promise<GrowthProfile> => {
  const response = await fetch(`${requireApiUrl()}/api/profile`, {
    method: 'PATCH',
    headers: authHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await parse<{ profile: GrowthProfile }>(response, 'Erro ao salvar seu perfil.');
  return data.profile;
};

export const getPlans = async (): Promise<{ plans: GrowthPlan[]; billing: any }> => {
  const response = await fetch(`${requireApiUrl()}/api/plans`);
  return parse(response, 'Erro ao carregar planos.');
};

export const getSubscription = async (): Promise<Subscription> => {
  const response = await fetch(`${requireApiUrl()}/api/subscription`, { headers: authHeaders() });
  const data = await parse<{ subscription: Subscription }>(response, 'Erro ao carregar plano atual.');
  return data.subscription;
};

export interface PlanUsage {
  plan: 'free' | 'pro' | 'team' | 'plus' | 'business' | 'partner';
  planName: string;
  source: 'paid' | 'trial' | 'legacy_grace' | 'team_member' | 'manual' | 'nexoffice' | 'free' | string;
  isAccountOwner: boolean;
  until: string | null;
  period: string;
  limits: { documents: number | null; signatures: number | null; icp: number | null; whatsapp: number | null; seats: number | null };
  usage: { documents: number; signatures: number; icp: number; whatsapp: number; seats: number };
  credits: { signatures: number; icp: number; whatsapp: number };
  features: { whatsapp: boolean; workspace: boolean; expenses: boolean };
}

export const getPlanUsage = async (): Promise<PlanUsage> => {
  const response = await fetch(`${requireApiUrl()}/api/plan/usage`, { headers: authHeaders() });
  const data = await parse<{ usage: PlanUsage }>(response, 'Erro ao carregar o uso do plano.');
  return data.usage;
};

// product: pro_monthly, pro_annual, team_monthly, team_annual, plus_monthly, plus_annual,
// pack_signatures_20, pack_icp_10, pack_whatsapp_500, pack_documents_1000
export const createPlanPixPayment = async (product: string, seats?: number): Promise<Payment> => {
  const response = await fetch(`${requireApiUrl()}/api/payments/woovi`, {
    method: 'POST',
    headers: authHeaders(true),
    body: JSON.stringify({ product_type: product, seats }),
  });
  const data = await parse<{ payment: Payment }>(response, 'Não foi possível criar a cobrança Pix.');
  return data.payment;
};

export const getPayment = async (paymentId: string): Promise<Payment> => {
  const response = await fetch(`${requireApiUrl()}/api/payments/${encodeURIComponent(paymentId)}`, {
    headers: authHeaders(),
  });
  const data = await parse<{ payment: Payment }>(response, 'Não foi possível consultar o pagamento.');
  return data.payment;
};

export const getWhatsAppStatus = async (): Promise<WhatsAppStatus> => {
  const response = await fetch(`${requireApiUrl()}/api/inbox/whatsapp/status`, { headers: authHeaders() });
  const data = await parse<{ whatsapp: WhatsAppStatus }>(response, 'Erro ao consultar WhatsApp.');
  return data.whatsapp;
};

export const createWhatsAppLinkCode = async (): Promise<{
  code: string;
  expiresAt: string;
  businessDisplayNumber: string;
  message: string;
  instruction: string;
}> => {
  const response = await fetch(`${requireApiUrl()}/api/inbox/whatsapp/link-code`, {
    method: 'POST',
    headers: authHeaders(),
  });
  return parse(response, 'Não foi possível gerar o código do WhatsApp.');
};
