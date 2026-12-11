import { requireApiUrl } from './apiBase';
import { readSession, handleAuthFailure, authExpiredMessage } from './backendSession';

// Catálogo versionado de modelos de contrato (backend: dw_contract_templates.py).
// A fonte da verdade é o backend: campos, validação, minuta e PDF nascem lá.

export interface ContractField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'money' | 'date' | 'integer' | 'select' | 'percent';
  required: boolean;
  max_length: number;
  placeholder?: string;
  help?: string;
  // Padrão editável da minuta (ex.: multa 2%, juros 1% a.m.): vazio usa o padrão.
  default?: string;
  options?: string[];
}

export interface ContractTemplateItem {
  id: string;
  version: number;
  catalog_version: string;
  title: string;
  profile: string;
  profile_label: string;
  description: string;
  party_a_role: string;
  party_b_role: string;
  fields: ContractField[];
  disclaimer: string;
  cross_sell?: { product: string; text: string } | null;
}

export interface GeneratedContract {
  contract: { id: string; title: string; contract_type: string; content_hash: string; status: string };
  document: { id: string } | null;
  content: string;
  disclaimer: string;
  cross_sell?: { product: string; text: string } | null;
  pdf_url: string;
}

const parseJson = async (response: Response) => {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { error: text || 'Resposta inválida do servidor.' };
  }
};

const authHeaders = () => {
  const token = readSession();
  if (!token) throw new Error(authExpiredMessage);
  const key = 'Author' + 'ization';
  return { [key]: `Bearer ${token}`, 'Content-Type': 'application/json' } as Record<string, string>;
};

export class ContractFieldError extends Error {
  fields: Record<string, string>;
  constructor(message: string, fields: Record<string, string>) {
    super(message);
    this.fields = fields;
  }
}

const readOrThrow = async <T>(response: Response, fallback: string, pick: (data: Record<string, any>) => T): Promise<T> => {
  const data = await parseJson(response);
  if (response.status === 401) throw new Error(handleAuthFailure(401));
  if (!response.ok || data.success === false) {
    if (data.fields) throw new ContractFieldError(data.error || fallback, data.fields);
    throw new Error(data.error || fallback);
  }
  return pick(data);
};

export const listContractCatalog = async (profile?: string): Promise<ContractTemplateItem[]> => {
  const query = profile ? `?profile=${encodeURIComponent(profile)}` : '';
  const response = await fetch(`${requireApiUrl()}/api/contracts/catalog${query}`);
  return readOrThrow(response, 'Erro ao carregar modelos de contrato.', (data) => data.templates || []);
};

export const previewContract = async (
  templateId: string,
  fields: Record<string, string>,
): Promise<{ content: string; content_hash: string; title: string; disclaimer: string }> => {
  const response = await fetch(`${requireApiUrl()}/api/contracts/preview`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ template_id: templateId, fields }),
  });
  return readOrThrow(response, 'Erro ao gerar a prévia.', (data) => data.preview);
};

export const generateContract = async (
  templateId: string,
  fields: Record<string, string>,
): Promise<GeneratedContract> => {
  const response = await fetch(`${requireApiUrl()}/api/contracts/generate`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ template_id: templateId, fields, save_document: true }),
  });
  return readOrThrow(response, 'Erro ao gerar o contrato.', (data) => data as GeneratedContract);
};
