import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Loader2,
  Sparkles,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import {
  getGrowthProfile,
  getOnboardingOptions,
  saveGrowthProfile,
  SegmentId,
  SegmentOption,
} from '../lib/growth';

export function OnboardingPrompt() {
  const [options, setOptions] = useState<SegmentOption[]>([]);
  const [selected, setSelected] = useState<SegmentId | ''>('');
  const [organization, setOrganization] = useState('');
  const [usageMode, setUsageMode] = useState<'personal' | 'professional' | 'team'>('professional');
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getGrowthProfile(), getOnboardingOptions()])
      .then(([profile, nextOptions]) => {
        if (!active) return;
        setOptions(nextOptions);
        if (!profile.onboardingCompleted) setVisible(true);
      })
      .catch(() => {
        // Onboarding must never block the core document experience.
      });
    return () => { active = false; };
  }, []);

  const option = useMemo(
    () => options.find((item) => item.id === selected) || null,
    [options, selected],
  );

  if (!visible || dismissed) return null;

  const selectSegment = (id: SegmentId) => {
    setSelected(id);
    setUsageMode(id === 'individual' ? 'personal' : 'professional');
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    setError('');
    try {
      await saveGrowthProfile({
        profession: selected,
        organizationName: organization.trim() || undefined,
        usageMode,
      });
      setVisible(false);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível salvar agora.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="min-h-full flex items-center justify-center py-4">
        <section className="w-full max-w-4xl rounded-[2rem] bg-white shadow-2xl overflow-hidden">
          <div className="bg-slate-950 text-white p-6 sm:p-8 flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-indigo-200 text-sm font-bold">
                <Sparkles size={17} /> PERSONALIZAR EM 30 SEGUNDOS
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mt-2">Como você trabalha com documentos?</h2>
              <p className="text-slate-300 mt-2 max-w-2xl">
                O DocWallet usa a mesma tecnologia, mas passa a falar a língua do seu negócio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0"
              aria-label="Fechar por agora"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 sm:p-7">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {options.map((item) => {
                const active = selected === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSegment(item.id)}
                    className={`rounded-2xl border p-4 text-left transition-all ${active ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 hover:border-indigo-200'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Building2 size={20} className={active ? 'text-indigo-600' : 'text-slate-400'} />
                      {active && <CheckCircle2 size={18} className="text-indigo-600" />}
                    </div>
                    <p className="font-black text-slate-950 mt-3">{item.label}</p>
                    <p className="text-xs text-slate-500 mt-1">{item.contextLabel}</p>
                  </button>
                );
              })}
            </div>

            {option && (
              <div className="mt-6 rounded-3xl bg-slate-50 border border-slate-200 p-5">
                <p className="font-black text-slate-950">{option.welcome}</p>
                <p className="text-sm text-slate-500 mt-2">
                  O DocWallet vai priorizar contextos como {option.examples.join(', ')}.
                </p>

                {selected !== 'individual' && (
                  <div className="grid md:grid-cols-[1fr_auto] gap-3 mt-5">
                    <input
                      value={organization}
                      onChange={(event) => setOrganization(event.target.value)}
                      placeholder="Nome do negócio (opcional)"
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setUsageMode('professional')}
                        className={`rounded-xl px-4 py-3 text-sm font-bold inline-flex items-center gap-2 ${usageMode !== 'team' ? 'bg-slate-950 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}
                      >
                        <UserRound size={16} /> Só eu
                      </button>
                      <button
                        type="button"
                        onClick={() => setUsageMode('team')}
                        className={`rounded-xl px-4 py-3 text-sm font-bold inline-flex items-center gap-2 ${usageMode === 'team' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}
                      >
                        <Users size={16} /> Tenho equipe
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button type="button" onClick={() => setDismissed(true)} className="text-sm font-bold text-slate-500">
                Fazer isso depois
              </button>
              <button
                type="button"
                onClick={save}
                disabled={!selected || saving}
                className="min-h-12 px-6 rounded-xl bg-indigo-600 text-white font-black disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                Usar o DocWallet assim
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
