import { useEffect, useMemo, useState } from 'react';
import { FileSignature, ShieldAlert, Sparkles } from 'lucide-react';
import {
  ContractFieldError,
  ContractTemplateItem,
  GeneratedContract,
  generateContract,
  listContractCatalog,
  previewContract,
} from '../lib/contractCatalog';
import { createSignatureRequest } from '../lib/signatures';
import { prepareIcpSessions } from '../lib/icpSignature';
import { readSession } from '../lib/backendSession';

// Fluxo: escolher perfil/modelo → preencher campos validados → prévia →
// gerar (guarda contrato + PDF no DocWallet) → enviar p/ assinatura
// (eletrônica ou ICP, nas rotas existentes). Cross-sell discreto, uma vez,
// só na tela de sucesso. Modelos são minutas p/ revisão — sem promessa de
// validade jurídica.

const inputClass =
  'mt-1 w-full border border-slate-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500';

export function ContractGeneratorPage() {
  const [templates, setTemplates] = useState<ContractTemplateItem[]>([]);
  const [profile, setProfile] = useState<string>('todos');
  const [selected, setSelected] = useState<ContractTemplateItem | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string>('');
  const [generated, setGenerated] = useState<GeneratedContract | null>(null);
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const loggedIn = Boolean(readSession());

  useEffect(() => {
    listContractCatalog()
      .then(setTemplates)
      .catch((err) => setError(err?.message || 'Não foi possível carregar os modelos.'));
  }, []);

  const profiles = useMemo(() => {
    const seen = new Map<string, string>();
    templates.forEach((t) => seen.set(t.profile, t.profile_label));
    return [...seen.entries()];
  }, [templates]);

  const visible = profile === 'todos' ? templates : templates.filter((t) => t.profile === profile);

  const choose = (template: ContractTemplateItem) => {
    setSelected(template);
    setValues({});
    setFieldErrors({});
    setPreview('');
    setGenerated(null);
    setStatus('');
    setError('');
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err: any) {
      if (err instanceof ContractFieldError) setFieldErrors(err.fields);
      setError(err?.message || 'Algo deu errado. Tente novamente.');
    } finally {
      setBusy(false);
    }
  };

  const handlePreview = () =>
    run(async () => {
      if (!selected) return;
      const result = await previewContract(selected.id, values);
      setFieldErrors({});
      setPreview(result.content);
    });

  const handleGenerate = () =>
    run(async () => {
      if (!selected) return;
      const result = await generateContract(selected.id, values);
      setFieldErrors({});
      setGenerated(result);
      setPreview(result.content);
      setStatus('Contrato gerado e guardado no seu DocWallet (PDF incluído).');
    });

  const handleSendElectronic = () =>
    run(async () => {
      if (!generated) return;
      if (!signerName.trim()) throw new Error('Informe o nome de quem vai assinar.');
      const request = await createSignatureRequest({
        title: generated.contract.title,
        contractContent: generated.content,
        parties: [{ name: signerName.trim(), email: signerEmail.trim() || undefined }],
      });
      setStatus(`Solicitação de assinatura eletrônica criada (${request.id}). Compartilhe o link pela tela de Assinaturas.`);
    });

  const handleSendIcp = () =>
    run(async () => {
      if (!generated) return;
      if (!signerName.trim()) throw new Error('Informe o nome de quem vai assinar.');
      const request = await createSignatureRequest({
        title: generated.contract.title,
        contractContent: generated.content,
        parties: [{ name: signerName.trim(), email: signerEmail.trim() || undefined }],
      });
      await prepareIcpSessions(request.id);
      setStatus('Solicitação criada e sessões ICP-Brasil preparadas. O signatário assina com certificado pelo link da solicitação.');
    });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-950 text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center">
              <FileSignature size={22} />
            </div>
            <div>
              <p className="font-bold text-lg">DocWallet</p>
              <p className="text-xs text-slate-400">Criar contrato por modelo</p>
            </div>
          </a>
          <a href="/modelos" className="text-sm text-slate-300 hover:text-white">Biblioteca de modelos</a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10 space-y-6">
        <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
          <h1 className="text-3xl font-bold text-slate-900">Qual contrato você precisa hoje?</h1>
          <p className="text-slate-600 mt-3 leading-relaxed">
            Escolha seu perfil, preencha os campos e gere a minuta em PDF já guardada no DocWallet,
            pronta para enviar para assinatura eletrônica ou com certificado ICP-Brasil.
          </p>
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-sm text-amber-900 leading-relaxed flex gap-3 mt-5">
            <ShieldAlert className="shrink-0 mt-0.5" size={18} />
            <p>
              Os modelos são minutas para revisão das partes — não são parecer jurídico e não garantem
              validade para o seu caso concreto. Em situações relevantes, revise com profissional habilitado.
            </p>
          </div>
          {!loggedIn && (
            <p className="text-sm text-slate-500 mt-4">
              Você pode ver os modelos sem login; para gerar e guardar, <a className="text-indigo-600 font-semibold" href="/">entre na sua conta</a>.
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-6">
            <button
              onClick={() => setProfile('todos')}
              className={`px-4 py-2 rounded-full text-sm font-semibold ${profile === 'todos' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              Todos
            </button>
            {profiles.map(([value, label]) => (
              <button
                key={value}
                onClick={() => setProfile(value)}
                className={`px-4 py-2 rounded-full text-sm font-semibold ${profile === value ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {error && <div className="bg-red-50 border border-red-100 text-red-800 rounded-2xl p-4 text-sm">{error}</div>}
        {status && <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 text-sm">{status}</div>}

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((template) => (
            <article
              key={template.id}
              className={`bg-white rounded-3xl border shadow-sm p-6 flex flex-col ${selected?.id === template.id ? 'border-indigo-400' : 'border-slate-100'}`}
            >
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full self-start">
                {template.profile_label}
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-4">{template.title}</h2>
              <p className="text-slate-600 text-sm leading-relaxed mt-2 flex-1">{template.description}</p>
              <button
                onClick={() => choose(template)}
                className="mt-5 px-4 py-3 bg-slate-950 text-white rounded-xl font-semibold text-sm hover:bg-slate-800"
              >
                Usar este modelo
              </button>
            </article>
          ))}
        </section>

        {selected && (
          <section className="grid lg:grid-cols-2 gap-6 items-start">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-900">{selected.title}</h2>
              <p className="text-sm text-slate-500 mt-1">
                {selected.party_a_role} × {selected.party_b_role} · modelo v{selected.version}
              </p>
              <div className="space-y-4 mt-5">
                {selected.fields.map((field) => (
                  <div key={field.key}>
                    <label className="text-sm font-semibold text-slate-700">
                      {field.label}{field.required ? ' *' : ''}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        className={`${inputClass} min-h-[96px]`}
                        maxLength={field.max_length}
                        placeholder={field.placeholder}
                        value={values[field.key] || ''}
                        onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        className={inputClass}
                        value={values[field.key] || ''}
                        onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                      >
                        <option value="">Selecione…</option>
                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className={inputClass}
                        type={field.type === 'date' ? 'date' : field.type === 'integer' || field.type === 'money' ? 'text' : 'text'}
                        inputMode={field.type === 'integer' || field.type === 'money' || field.type === 'percent' ? 'decimal' : undefined}
                        maxLength={field.max_length}
                        placeholder={field.placeholder || (field.default && field.default.length <= 4 ? `Padrão: ${field.default}` : undefined)}
                        value={values[field.key] || ''}
                        onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                      />
                    )}
                    {field.help && <p className="text-xs text-slate-400 mt-1">{field.help}</p>}
                    {fieldErrors[field.key] && <p className="text-xs text-red-600 mt-1">{fieldErrors[field.key]}</p>}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 mt-6">
                <button onClick={handlePreview} disabled={busy || !loggedIn} className="px-5 py-3 rounded-xl bg-slate-100 font-semibold text-sm disabled:opacity-50">
                  Ver prévia
                </button>
                <button onClick={handleGenerate} disabled={busy || !loggedIn} className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
                  Gerar e guardar no DocWallet
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-4">{selected.disclaimer}</p>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-950 text-slate-100 rounded-3xl shadow-sm p-6">
                <h3 className="font-bold">Prévia da minuta</h3>
                {preview ? (
                  <pre className="whitespace-pre-wrap text-sm leading-relaxed mt-4 max-h-[560px] overflow-auto">{preview}</pre>
                ) : (
                  <p className="text-slate-400 text-sm mt-4">Preencha os campos e toque em “Ver prévia”.</p>
                )}
              </div>

              {generated && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
                  <h3 className="font-bold text-slate-900">Enviar para assinatura</h3>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">Nome de quem assina *</label>
                    <input className={inputClass} value={signerName} onChange={(e) => setSignerName(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700">E-mail de quem assina (opcional)</label>
                    <input className={inputClass} type="email" value={signerEmail} onChange={(e) => setSignerEmail(e.target.value)} />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={handleSendElectronic} disabled={busy} className="px-5 py-3 rounded-xl bg-slate-950 text-white font-semibold text-sm disabled:opacity-50">
                      Assinatura eletrônica
                    </button>
                    <button onClick={handleSendIcp} disabled={busy} className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
                      Certificado ICP-Brasil
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    O PDF gerado ficou guardado no seu DocWallet. A assinatura segue o fluxo atual do
                    DocWallet; o vencimento do contrato entra nas suas pendências.
                  </p>
                  {generated.cross_sell && (
                    <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-sm text-indigo-900 flex gap-3">
                      <Sparkles className="shrink-0 mt-0.5" size={18} />
                      <p><strong>{generated.cross_sell.product}:</strong> {generated.cross_sell.text}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
