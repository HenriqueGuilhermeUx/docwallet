import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import { createWhatsAppLinkCode, getWhatsAppStatus, WhatsAppStatus } from '../lib/growth';

export function WhatsAppInboxCard() {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null);
  const [link, setLink] = useState<{
    code: string;
    expiresAt: string;
    businessDisplayNumber: string;
    message: string;
    instruction: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      setStatus(await getWhatsAppStatus());
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  // Depois de mostrar o código, confere sozinho se o número já foi ligado.
  useEffect(() => {
    if (!link || status?.phoneLinked) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      getWhatsAppStatus()
        .then((next) => {
          setStatus(next);
          if (next.phoneLinked || tries > 40) window.clearInterval(timer);
        })
        .catch(() => undefined);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [link, status?.phoneLinked]);

  const waUrl = useMemo(() => {
    if (!link) return '';
    const phone = link.businessDisplayNumber.replace(/\D/g, '');
    return `https://wa.me/${phone}?text=${encodeURIComponent(link.message)}`;
  }, [link]);

  if (loading || !status?.configured) return null;

  if (status.phoneLinked) {
    const businessPhone = (status.businessDisplayNumber || '').replace(/\D/g, '');
    const menuUrl = businessPhone ? `https://wa.me/${businessPhone}?text=${encodeURIComponent('MENU')}` : '';

    return (
      <section id="whatsapp-inbox" className="rounded-3xl bg-emerald-50 border border-emerald-100 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <MessageCircle size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-black text-slate-950 text-xl">Seu DocWallet também funciona pelo WhatsApp</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-100">
                <CheckCircle2 size={14} /> conectado
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2">
              Seu número {status.phoneMasked} está vinculado. Envie PDF ou foto para a Inbox, use <strong>DESPESA</strong> para comprovantes corporativos ou escreva <strong>MENU</strong> para ver as ações disponíveis.
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-4">
              {[
                ['MENU', 'Ver todas as ações'],
                ['DESPESA', 'Enviar comprovantes'],
                ['ASSINATURAS', 'Ver assinaturas'],
                ['PENDENCIAS', 'Ver o que exige atenção'],
              ].map(([command, description]) => (
                <div key={command} className="rounded-xl bg-white border border-emerald-100 p-3">
                  <code className="text-xs font-black text-emerald-700">{command}</code>
                  <p className="text-xs text-slate-500 mt-1">{description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {menuUrl && (
                <a
                  href={menuUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 px-4 rounded-xl bg-emerald-600 text-white font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle size={17} /> Abrir menu no WhatsApp
                </a>
              )}
              <a
                href="/como-usar#despesas"
                className="min-h-11 px-4 rounded-xl bg-white border border-emerald-100 text-emerald-800 font-bold inline-flex items-center justify-center"
              >
                Ver tudo que posso fazer
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const createLink = async () => {
    setWorking(true);
    setError('');
    try {
      setLink(await createWhatsAppLinkCode());
    } catch (err: any) {
      setError(err?.message || 'Não foi possível gerar o vínculo.');
    } finally {
      setWorking(false);
    }
  };

  return (
    <section id="whatsapp-inbox" className="rounded-3xl bg-emerald-50 border border-emerald-100 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <MessageCircle size={22} />
        </div>
        <div className="flex-1">
          <h2 className="font-black text-slate-950 text-xl">Use o DocWallet pelo WhatsApp</h2>
          <p className="text-sm text-slate-600 mt-2">
            Ligue seu número uma vez. Depois é só mandar foto de comprovante, PDF ou perguntar "cadê o contrato do João?".
          </p>

          {!link ? (
            <button
              type="button"
              onClick={createLink}
              disabled={working}
              className="mt-4 min-h-11 px-4 rounded-xl bg-emerald-600 text-white font-bold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {working && <Loader2 size={16} className="animate-spin" />}
              Ligar meu WhatsApp
            </button>
          ) : (
            <div className="mt-4 rounded-2xl bg-white border border-emerald-100 p-4">
              <p className="text-sm font-bold text-slate-900">Toque em Abrir WhatsApp e envie a mensagem que já vem escrita:</p>
              <div className="mt-2 flex gap-2">
                <code className="flex-1 rounded-xl bg-slate-950 text-white px-3 py-2 text-sm font-bold">{link.message}</code>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(link.message).catch(() => undefined)}
                  className="w-11 rounded-xl border border-slate-200 flex items-center justify-center"
                  aria-label="Copiar código"
                >
                  <Copy size={17} />
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mt-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 px-4 rounded-xl bg-emerald-600 text-white font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle size={17} /> Abrir WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => { setWorking(true); load().finally(() => setWorking(false)); }}
                  disabled={working}
                  className="min-h-11 px-4 rounded-xl bg-slate-100 text-slate-800 font-bold inline-flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16} /> Já enviei
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
        </div>
      </div>
    </section>
  );
}
