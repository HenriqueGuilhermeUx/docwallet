import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSignature,
  Inbox,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';

const salesContact = 'mailto:corporate@alternativeventures.com.br?subject=DocWallet%20Empresas%20-%20Demonstra%C3%A7%C3%A3o';

const cases = [
  {
    title: 'Equipes em viagem',
    text: 'Receba comprovantes de despesas pelo WhatsApp vinculado, organize por viagem e centro de custo e acompanhe a revisão pelo gestor.',
  },
  {
    title: 'Imobiliária',
    text: 'Corretores enviam documentos; o gestor acompanha imóvel, negociação, partes, contratos e o que ainda falta.',
  },
  {
    title: 'Consultório',
    text: 'Equipe organiza consentimentos, orçamentos, contratos e documentos por paciente ou tratamento.',
  },
  {
    title: 'Contabilidade',
    text: 'Documentos entram por cliente e competência; pendências e obrigações ficam visíveis sem planilhas paralelas.',
  },
  {
    title: 'Jurídico e consultoria',
    text: 'Contratos, procurações, anexos, clientes, casos e prazos organizados numa visão única.',
  },
  {
    title: 'RH',
    text: 'Documentos de funcionários, admissões e termos ficam associados à pessoa e à jornada correta.',
  },
  {
    title: 'Prestadores',
    text: 'Proposta vira contrato, assinatura, PDF final e histórico por cliente ou serviço.',
  },
];

const features = [
  'Inbox inteligente de documentos',
  'Usuários e responsáveis',
  'Projetos, missões, clientes ou atendimentos',
  'Intelligence para partes, prazos, valores e obrigações',
  'Criação de contratos e modelos',
  'Assinatura por link, e-mail e WhatsApp',
  'PDF final e evidências',
  'DocFlow para operações mais complexas',
  'Despesas corporativas com revisão e exportação CSV',
  'Consulta de comprovantes idênticos e políticas de gastos',
];

export function BusinessPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-950 text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center"><Building2 size={22} /></div>
            <div>
              <p className="font-black text-lg">DocWallet Empresas</p>
              <p className="text-xs text-slate-400">documentos que viram operação</p>
            </div>
          </a>
          <a href="/" className="text-sm font-bold text-slate-300 hover:text-white">Voltar</a>
        </div>
      </header>

      <main>
        <section className="bg-slate-950 text-white">
          <div className="max-w-6xl mx-auto px-4 py-12 lg:py-16 grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 px-3 py-1 rounded-full text-sm font-bold text-indigo-100">
                <Sparkles size={16} /> SUA EQUIPE ENVIA. O DOCWALLET ORGANIZA.
              </div>
              <h1 className="text-4xl md:text-6xl font-black leading-[1.05] mt-5">
                Documentos, despesas e contratos da sua equipe em uma única operação.
              </h1>
              <p className="text-slate-300 text-lg leading-relaxed mt-5 max-w-2xl">
                Sua equipe envia documentos e comprovantes pelo canal que já utiliza. O DocWallet organiza as informações identificáveis e o gestor acompanha despesas, pendências, contratos e assinaturas.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-7">
                <a href="/planos" className="px-6 py-3.5 bg-indigo-600 text-white rounded-xl font-black text-center inline-flex items-center justify-center gap-2">
                  Ver planos <ArrowRight size={17} />
                </a>
                <a href="/equipe" className="px-6 py-3.5 bg-white text-slate-950 rounded-xl font-black text-center">
                  Abrir área de equipe
                </a>
                <a href={salesContact} className="px-6 py-3.5 border border-white/30 rounded-xl font-black text-center">Solicitar demonstração</a>
              </div>
            </div>

            <div className="bg-white text-slate-950 rounded-3xl p-6 shadow-2xl">
              <p className="text-xs font-black uppercase tracking-wide text-indigo-600">Painel do gestor · exemplo ilustrativo</p>
              <div className="grid grid-cols-3 gap-2 mt-4">
                {[
                  ['32', 'documentos'],
                  ['6', 'pendências'],
                  ['4', 'projetos'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                    <p className="text-2xl font-black">{value}</p>
                    <p className="text-xs text-slate-500 mt-1">{label}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2 mt-4">
                {[
                  ['Ana', 'Imóvel Jardins', 'falta 1 assinatura'],
                  ['Carlos', 'Cliente Almeida', 'documentação completa'],
                  ['Marina', 'Atendimento 184', '2 itens para revisar'],
                ].map(([person, context, status]) => (
                  <div key={person} className="rounded-2xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold">{person}</p>
                      <p className="text-xs text-slate-500">{context}</p>
                    </div>
                    <p className="text-xs text-slate-600 text-right">{status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-6">
            <div className="rounded-3xl bg-white border border-slate-200 p-6">
              <Inbox className="text-indigo-600" size={30} />
              <h2 className="text-2xl font-black text-slate-950 mt-4">Uma Inbox para a empresa.</h2>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Arquivos podem chegar pelo app, web e, quando o canal estiver conectado, pelo WhatsApp. O documento entra no mesmo motor de Intelligence.
              </p>
              <div className="space-y-2 mt-5">
                {features.map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-slate-950 text-white p-6">
              <Users className="text-indigo-300" size={30} />
              <h2 className="text-2xl font-black mt-4">A mesma estrutura, com a linguagem de cada negócio.</h2>
              <div className="grid sm:grid-cols-2 gap-3 mt-5">
                {cases.map((item) => (
                  <div key={item.title} className="rounded-2xl bg-white/10 border border-white/10 p-4">
                    <p className="font-black">{item.title}</p>
                    <p className="text-sm text-slate-300 mt-2">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 pb-12 grid md:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-6">
            <FileSignature className="text-indigo-600" size={28} />
            <h3 className="font-black text-xl mt-4">Contratos continuam centrais</h3>
            <p className="text-sm text-slate-600 mt-2">Crie pelo modelo, ajuste, envie para assinatura e guarde o PDF final.</p>
          </div>
          <div className="rounded-3xl bg-white border border-slate-200 p-6">
            <MessageCircle className="text-emerald-600" size={28} />
            <h3 className="font-black text-xl mt-4">WhatsApp no fluxo</h3>
            <p className="text-sm text-slate-600 mt-2">Com o canal vinculado, receba documentos e comprovantes, pesquise arquivos e acompanhe pendências.</p>
          </div>
          <div className="rounded-3xl bg-indigo-600 text-white p-6">
            <p className="text-xs font-black uppercase tracking-wide text-indigo-100">Plano Equipe</p>
            <p className="text-3xl font-black mt-2">R$ 99,90<span className="text-sm font-semibold text-indigo-100">/mês</span></p>
            <p className="text-sm text-indigo-100 mt-3">5 usuários incluídos, +R$ 14,90 por usuário. Despesas com aprovação, projetos e painel do gestor. Pix mensal ou anual, com 14 dias grátis para testar.</p>
            <a href="/planos" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white text-indigo-700 px-4 py-3 font-black">
              Ver planos <ArrowRight size={17} />
            </a>
          </div>
        </section>
        <section id="despesas" className="max-w-6xl mx-auto px-4 pb-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black text-slate-950">Prestação de contas sem perder comprovantes</h2>
            <p className="text-slate-600 mt-2">Vincule o WhatsApp, escolha a empresa e envie foto ou PDF no modo DESPESA. A análise auxilia a organização; valores não identificados precisam de revisão.</p>
            <div className="grid sm:grid-cols-3 gap-3 mt-5">
              {[["1. Envie", "Funcionário envia comprovantes no modo DESPESA."], ["2. Revise", "Gestor confere valores, políticas e possíveis duplicidades."], ["3. Consolide", "Consulte relatórios por viagem, funcionário e centro de custo e exporte CSV."]].map(([title, text]) => <div key={title} className="rounded-2xl bg-slate-50 p-4"><p className="font-black">{title}</p><p className="text-sm text-slate-600 mt-1">{text}</p></div>)}
            </div>
            <div className="flex flex-wrap gap-4 mt-5"><a href="/como-usar" className="text-indigo-700 font-bold">Veja como funciona</a><a href={salesContact} className="text-indigo-700 font-bold">Converse com comercial</a></div>
          </div>
        </section>
      </main>
    </div>
  );
}
