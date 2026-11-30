import { ArrowRight, Building2, CheckCircle2, Sparkles, Users } from 'lucide-react';

type PricingSectionProps = {
  onStart: () => void;
};

const plans = [
  {
    name: 'Grátis',
    price: 'R$ 0',
    suffix: '',
    description: 'Para conhecer o DocWallet e organizar seus primeiros documentos.',
    features: [
      'Inbox de documentos',
      'Organização e busca',
      'Compartilhamento',
      'Acesso aos modelos de contrato',
    ],
    highlight: false,
    audience: 'Pessoa física e teste',
  },
  {
    name: 'Pro',
    price: 'R$ 49,90',
    suffix: '/mês',
    description: 'Para profissional autônomo e pequeno negócio que resolve documentos todos os dias.',
    features: [
      'Inbox inteligente com IA',
      'Contratos e assinaturas',
      'Pendências, prazos e alertas',
      'WhatsApp no fluxo documental',
      'PDF final e evidências',
    ],
    highlight: true,
    audience: 'Profissionais e pequenos negócios',
  },
  {
    name: 'Equipe',
    price: 'R$ 99,90',
    suffix: '/mês',
    description: 'Para empresas que recebem documentos de várias pessoas e precisam enxergar a operação.',
    features: [
      'Tudo do Pro',
      'Área de usuários',
      'Projetos, missões e clientes',
      'Documentos por responsável',
      'Painel consolidado do gestor',
      'Contexto sugerido pela Intelligence',
    ],
    highlight: false,
    audience: 'Equipes e operações',
  },
  {
    name: 'Business',
    price: 'Sob consulta',
    suffix: '',
    description: 'Para operações maiores, integrações, automações e necessidades específicas.',
    features: [
      'Tudo do Equipe',
      'DocFlow e integrações',
      'API e automações',
      'Configuração por processo',
      'Recursos avançados de confiança documental',
    ],
    highlight: false,
    audience: 'Operações sob medida',
  },
];

export function PricingSection({ onStart }: PricingSectionProps) {
  return (
    <section id="precos" className="max-w-6xl mx-auto px-4 pb-12">
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 text-indigo-600 font-bold text-sm">
          <Sparkles size={17} /> PREÇOS SIMPLES
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-950 mt-3">
          Pague pelo trabalho que o DocWallet resolve, não por tecnologia escondida.
        </h2>
        <p className="text-slate-600 mt-4">
          Preços de lançamento. Crie a conta e teste primeiro; o upgrade recorrente será ativado dentro da conta quando a cobrança dos novos planos estiver disponível.
        </p>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 mt-8">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`rounded-3xl p-6 border flex flex-col ${plan.highlight ? 'bg-slate-950 text-white border-slate-950 shadow-xl' : 'bg-white text-slate-950 border-slate-200'}`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className={`text-xs font-black uppercase tracking-wide ${plan.highlight ? 'text-indigo-300' : 'text-indigo-600'}`}>{plan.audience}</p>
                <h3 className="text-2xl font-black mt-1">{plan.name}</h3>
              </div>
              {plan.name === 'Equipe' ? <Users size={24} className={plan.highlight ? 'text-indigo-300' : 'text-indigo-600'} /> : plan.name === 'Business' ? <Building2 size={24} className={plan.highlight ? 'text-indigo-300' : 'text-indigo-600'} /> : null}
            </div>

            <div className="mt-5">
              <span className="text-3xl font-black">{plan.price}</span>
              {plan.suffix && <span className={`text-sm ml-1 ${plan.highlight ? 'text-slate-300' : 'text-slate-500'}`}>{plan.suffix}</span>}
            </div>

            <p className={`text-sm leading-relaxed mt-3 ${plan.highlight ? 'text-slate-300' : 'text-slate-600'}`}>{plan.description}</p>

            <div className="space-y-2 mt-5 flex-1">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 size={17} className={plan.highlight ? 'text-emerald-300 shrink-0 mt-0.5' : 'text-emerald-600 shrink-0 mt-0.5'} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <button
              onClick={onStart}
              className={`mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold ${plan.highlight ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-950 text-white hover:bg-slate-800'}`}
            >
              {plan.name === 'Grátis' ? 'Começar grátis' : 'Criar conta e testar'} <ArrowRight size={17} />
            </button>
          </article>
        ))}
      </div>

      <p className="text-xs text-slate-500 text-center mt-5">
        Serviços externos de autenticação, certificado digital ou verificações especiais podem ter cobrança adicional quando aplicável.
      </p>
    </section>
  );
}
