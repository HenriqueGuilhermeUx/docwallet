/**
 * Cofre local das chaves privadas de DID.
 *
 * A chave nunca fica em texto puro no navegador: é cifrada com AES-GCM usando uma
 * chave derivada da senha do usuário (PBKDF2-SHA256, 310 mil iterações). Sem a
 * senha, o conteúdo do localStorage não serve para assinar nada.
 */

const PREFIX = 'didkey_enc_';
const LEGACY_PREFIX = 'did_private_';
const ITERATIONS = 310_000;

type Sealed = { v: 1; salt: string; iv: string; data: string };

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

async function deriveKey(passphrase: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function validatePassphrase(passphrase: string | null): passphrase is string {
  return typeof passphrase === 'string' && passphrase.length >= 8;
}

export async function sealPrivateKey(did: string, privateKeyHex: string, passphrase: string) {
  if (!validatePassphrase(passphrase)) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(privateKeyHex));
  const sealed: Sealed = { v: 1, salt: b64(salt), iv: b64(iv), data: b64(data) };
  localStorage.setItem(PREFIX + did, JSON.stringify(sealed));
}

export async function openPrivateKey(did: string, passphrase: string): Promise<string> {
  const raw = localStorage.getItem(PREFIX + did);
  if (!raw) throw new Error('Chave desta identidade não encontrada neste navegador.');
  const sealed = JSON.parse(raw) as Sealed;
  try {
    const key = await deriveKey(passphrase, unb64(sealed.salt));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(sealed.iv) }, key, unb64(sealed.data));
    return dec.decode(plain);
  } catch {
    throw new Error('Senha incorreta.');
  }
}

export function hasSealedKey(did: string) {
  return Boolean(localStorage.getItem(PREFIX + did));
}

/** DIDs criados antes do cofre, com chave ainda em texto puro. */
export function legacyPlaintextDids(): string[] {
  const dids = new Set<string>();
  for (const k of Object.keys(localStorage)) {
    if (k.startsWith(LEGACY_PREFIX)) dids.add(k.slice(LEGACY_PREFIX.length));
    else if (k.startsWith('did_')) {
      try {
        const doc = JSON.parse(localStorage.getItem(k) || '{}');
        if (doc && typeof doc.privateKey === 'string') dids.add(k.slice(4));
      } catch { /* entrada que não é JSON */ }
    }
  }
  return [...dids];
}

/** Cifra as chaves antigas com a senha e apaga o texto puro. */
export async function migrateLegacyKeys(passphrase: string) {
  const dids = legacyPlaintextDids();
  for (const did of dids) {
    const docRaw = localStorage.getItem('did_' + did);
    let doc: any = null;
    try { doc = docRaw ? JSON.parse(docRaw) : null; } catch { doc = null; }
    const key = localStorage.getItem(LEGACY_PREFIX + did) || (doc && typeof doc.privateKey === 'string' ? doc.privateKey : null);
    if (key && !hasSealedKey(did)) await sealPrivateKey(did, key, passphrase);
    localStorage.removeItem(LEGACY_PREFIX + did);
    if (doc && 'privateKey' in doc) {
      delete doc.privateKey;
      localStorage.setItem('did_' + did, JSON.stringify(doc));
    }
  }
  return dids.length;
}
