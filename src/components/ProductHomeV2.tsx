import {
  ArrowRight,
  BadgeCheck,
  Brain,
  Building2,
  CheckCircle2,
  FileSignature,
  HeartPulse,
  Home,
  MessageCircle,
  Receipt,
  Scale,
  Sparkles,
  Upload,
  Users,} from 'lucide-react';
import { PricingSection } from './PricingSection';

const useCases = [
  {
    icon: Home,
    title: 'Imobiliárias e corretores',
    text: 'Propostas, documentos das partes, contratos, vistorias e prazos em um só fluxo. Veja o que falta e envie para assinatura.',
    examples: ['locação e venda', 'documentos das partes', 'vistorias e comprovantes'],
  },
  {
    icon: HeartPulse,
    title: 'Dentistas e consultórios',
    text: 'Termos de consentimento, orçamentos, contratos e documentos do paciente organizados com assinatura e histórico.',
    examples: ['consentimentos', 'orçamentos', 'documentos do paciente'],
  },
  {
    icon: Building2,
    title: 'Contadores e escritórios',
    text: 'Receba documentos de clientes, identifique datas e obrigações e mantenha procurações, certidões e comprovantes organizados.',
    examples: ['certidões e guias', 'procurações', 'contratos sociais'],
  },
  {
    icon: Scale,
    title: 'Advogados e consultorias',
    text: 'Entenda contratos e anexos, acompanhe vencimentos, organize procurações e NDAs e preserve a trilha documental.',
    examples: ['contratos e NDAs', 'procurações', 'prazos e anexos'],
  },
  {
    icon: Users,
    title: 'RH e pequenas empresas',
    text: 'Funcionários enviam documentos; o gestor acompanha pendências, pessoas, projetos, termos e assinaturas sem planilhas paralelas.',
    examples: ['admissão', 'equipes', 'projetos e missões'],
  },
  {
    icon: Receipt,
    title: 'Despesas e viagens corporativas',
    text: 'Funcionários mandam foto ou PDF de Uber, hotel, alimentação, combustível e outros gastos pelo WhatsApp. O gestor recebe tudo organizado para revisar.',
    examples: ['comprovantes pelo WhatsApp', 'viagens e projetos', 'aprovação de despesas'],
  },
  {
    icon: FileSignature,
    title: 'Prestadores de serviço',
    text: 'Crie proposta ou contrato, envie para assinatura, guarde o PDF final e encontre depois tudo que ficou combinado.',
    examples: ['propostas', 'contratos', 'aceites e recibos'],
  },
];

const trustItems = [
  'Assinatura eletrônica com evidências',
  'OTP e trilha de auditoria',
  'PDF final para baixar e compartilhar',
  'ICP-Brasil quando o caso exigir',
  'Hash e verificação de integridade',
  'DocFlow para operações avançadas',
];

export const ProductHomeV2: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  return (
    <main className="bg-slate-50">
      <section className="max-w-6xl mx-auto px-4 pt-8 sm:pt-12">
        <div className="bg-slate-950 text-white rounded-[2rem] overflow-hidden">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 p-7 sm:p-10 lg:p-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 text-indigo-100 px-3 py-1 rounded-full text-sm font-bold">
                <Sparkles size={16} /> Documentos que viram ação
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.04] mt-5">
                Mande o documento. O DocWallet entende o que é e ajuda você a resolver.
              </h1>
              <p className="text-slate-300 mt-5 text-base sm:text-lg leading-relaxed max-w-2xl">
                Receba e organize documentos, identifique partes, datas, valores e obrigações, crie contratos, colete assinaturas e guarde a prova final.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-7">
                <button onClick={onStart} className="px-7 py-3.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors shadow-lg active:scale-95">
                  Testar com um documento
                </button>
                <a href="#como-funciona" className="px-7 py-3.5 bg-white text-slate-950 rounded-xl font-bold hover:bg-slate-100 transition-colors text-center">
                  Ver como funciona
                </a>
                <a href="/modelos" className="px-7 py-3.5 bg-white/10 border border-white/10 text-white rounded-xl font-bold hover:bg-white/15 transition-colors text-center">
                  Criar um contrato
                </a>
              </div>
              <p className="text-xs text-slate-400 mt-5">
                Você vê a tarefa. O DocWallet cuida de inteligência, evidências, integridade e fluxo por trás.
              </p>
            </div>

            <div className="bg-white text-slate-950 rounded-[1.7rem] p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">Inbox inteligente</p>
                  <p className="text-2xl font-black mt-1">contrato-locacao.pdf</p>
                </div>
                <Brain className="text-indigo-600" size={30} />
              </div>
              <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs text-slate-400 font-bold uppercase">O DocWallet entendeu</p>
                <p className="font-black mt-2">Contrato de locação residencial</p>
                <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
                  <div className="rounded-xl bg-white border border-slate-200 p-3">
                    <p className="text-slate-400 text-xs">Vigência</p>
                    <p className="font-bold mt-1">12 meses</p>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3">
                    <p className="text-slate-400 text-xs">Ação</p>
                    <p className="font-bold mt-1">1 assinatura falta</p>
                  </div>
                </div>
                <div className="mt-3 rounded-xl bg-amber-50 border border-amber-100 p-3 text-sm text-amber-900">
                  Reajuste e prazo importante identificados.
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="rounded-xl bg-indigo-600 text-white px-4 py-3 text-sm font-bold text-center">Enviar para assinatura</div>
                <div className="rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-bold text-center">WhatsApp</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-sm font-black text-indigo-600 uppercase tracking-wide">Um fluxo simples</p>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 mt-2">Receber → Entender → Resolver → Assinar → Comprovar</h2>
          <p className="text-slate-600 mt-4">A tecnologia continua poderosa. A experiência fica simples.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-8">
          {[
            ['1', 'Receber', 'Upload, arquivo ou câmera no app.'],
            ['2', 'Entender', 'Partes, datas, valores e obrigações.'],
            ['3', 'Resolver', 'Pendências e próxima ação primeiro.'],
            ['4', 'Assinar', 'Envie por e-mail ou WhatsApp.'],
            ['5', 'Comprovar', 'PDF final e evidências quando precisar.'],
          ].map(([step, title, text]) => (
            <div key={step} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-black text-sm">{step}</div>
              <h3 className="font-black text-slate-950 mt-4">{title}</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-12">
        <div className="rounded-[2rem] bg-white border border-slate-200 p-7 sm:p-9 grid lg:grid-cols-[0.85fr_1.15fr] gap-7 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <Upload size={17} /> INBOX INTELIGENTE
            </div>
            <h2 className="text-3xl font-black text-slate-950 mt-3">Não é só um cofre. É a entrada do trabalho.</h2>
            <p className="text-slate-600 mt-4 leading-relaxed">
              Quando um documento entra no DocWallet, ele é salvo e a análise começa. O arquivo pode virar uma pendência, assinatura, contrato ou próximo passo.
            </p>
            <button onClick={onStart} className="mt-6 inline-flex items-center gap-2 px-5 py-3 bg-slate-950 text-white rounded-xl font-bold">
              Abrir minha Inbox <ArrowRight size={17} />
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
              <Upload className="text-indigo-600" size={24} />
              <p className="font-black mt-4">Upload e app</p>
              <p className="text-sm text-slate-500 mt-2">Documento entra e já pode seguir para análise.</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5">
              <MessageCircle className="text-emerald-600" size={24} />
              <p className="font-black mt-4">WhatsApp</p>
              <p className="text-sm text-slate-600 mt-2">Compartilhe documentos e envie solicitações de assinatura.</p>
            </div>
            <div className="rounded-2xl bg-violet-50 border border-violet-100 p-5">
              <Brain className="text-violet-600" size={24} />
              <p className="font-black mt-4">Inteligência</p>
              <p className="text-sm text-slate-600 mt-2">Pergunte sobre prazos, valores, partes, multas e obrigações.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-950 text-white border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-[0.85fr_1.15fr] gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-indigo-200 text-sm font-bold">
              <Users size={18} /> EQUIPES E VISÃO DO GESTOR
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mt-3">Funcionários alimentam a operação. O gestor enxerga o todo.</h2>
            <p className="text-slate-300 mt-4 leading-relaxed">
              Uma empresa pode ter vários usuários enviando documentos. O DocWallet passa a relacionar cada item à pessoa, cliente, projeto, missão ou atendimento correto e entrega ao gestor uma visão consolidada.
            </p>
            <div className="grid sm:grid-cols-2 gap-2 mt-6 text-sm">
              {['Quem enviou cada documento', 'Pessoa ou cliente relacionado', 'Projeto, obra, missão ou atendimento', 'Pendências e prazos por responsável', 'Assinaturas em aberto', 'Visão geral para o gestor'].map((item) => (
                <div key={item} className="rounded-xl bg-white/10 border border-white/10 p-3 flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-300 shrink-0" size={17} /> {item}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white text-slate-950 rounded-3xl p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">Painel do gestor</p>
            <div className="grid grid-cols-3 gap-2 mt-4">
              {[
                ['24', 'documentos hoje'],
                ['5', 'pendências'],
                ['3', 'projetos ativos'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <p className="text-2xl font-black">{value}</p>
                  <p className="text-xs text-slate-500 mt-1">{label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              {[
                ['Ana', 'Obra Riviera', '3 documentos • 1 pendência'],
                ['Carlos', 'Cliente Almeida', '2 documentos • completo'],
                ['Marina', 'Atendimento 1482', '1 contrato • falta assinatura'],
              ].map(([person, mission, status]) => (
                <div key={person} className="rounded-2xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold">{person}</p>
                      <p className="text-xs text-slate-500">{mission}</p>
                    </div>
                    <p className="text-xs text-slate-600 text-right">{status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="para-quem" className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="max-w-3xl">
            <p className="text-sm font-black text-indigo-600 uppercase tracking-wide">Feito para quem vive de documentos</p>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 mt-2">Cada negócio usa de um jeito. A lógica é a mesma: documento entra, trabalho anda.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {useCases.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <Icon className="text-indigo-600" size={28} />
                  <h3 className="font-black text-xl text-slate-950 mt-4">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-3">{item.text}</p>
                  <div className="flex flex-wrap gap-2 mt-5">
                    {item.examples.map((example) => (
                      <span key={example} className="text-xs bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-full">{example}</span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-indigo-50 border border-indigo-100 p-5">
            <div>
              <p className="font-black text-slate-950">Quer ver o passo a passo de cada cenário?</p>
              <p className="text-sm text-slate-600 mt-1">Veja exemplos completos de WhatsApp, despesas, contratos, assinaturas, equipes e documentos.</p>
            </div>
            <a href="/casos-de-uso" className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold">
              Explorar casos de uso <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <section id="contratos" className="max-w-6xl mx-auto px-4 py-12">
        <div className="rounded-[2rem] bg-indigo-600 text-white p-7 sm:p-10 grid lg:grid-cols-[1fr_0.85fr] gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-indigo-100 font-bold text-sm">
              <FileSignature size={17} /> CRIAÇÃO DE CONTRATOS
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mt-3">Crie, ajuste, envie para assinatura e guarde a versão final.</h2>
            <p className="text-indigo-100 mt-4 leading-relaxed">
              A biblioteca de modelos permanece central: contratos comerciais, imobiliários, pessoais, financeiros e outros pontos de partida para editar e formalizar.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <a href="/modelos" className="inline-flex items-center gap-2 px-5 py-3 bg-white text-indigo-700 rounded-xl font-bold">
                Ver modelos <ArrowRight size={17} />
              </a>
              <a href="/assinaturas" className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-500 border border-indigo-400 text-white rounded-xl font-bold">
                Enviar para assinatura
              </a>
            </div>
          </div>
          <div className="bg-white/10 border border-white/10 rounded-3xl p-5">
            {['Escolha um modelo', 'Edite os dados e cláusulas', 'Envie para uma ou mais partes', 'Acompanhe quem ainda não assinou', 'Baixe o PDF final e as evidências'].map((item) => (
              <div key={item} className="flex items-center gap-3 py-3 border-b border-white/10 last:border-0">
                <CheckCircle2 className="text-emerald-300 shrink-0" size={20} />
                <span className="font-semibold">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-5">
          <div className="rounded-3xl bg-emerald-50 border border-emerald-100 p-7">
            <MessageCircle className="text-emerald-600" size={30} />
            <h2 className="text-2xl font-black text-slate-950 mt-4">WhatsApp faz parte do fluxo.</h2>
            <p className="text-slate-600 mt-3 leading-relaxed">
              Cliente, proprietário, paciente ou fornecedor não precisa aprender outro canal. O DocWallet já permite compartilhar documentos e enviar links de assinatura pelo WhatsApp.
            </p>
            <a href="/assinaturas" className="mt-5 inline-flex items-center gap-2 font-bold text-emerald-700">
              Ver assinaturas <ArrowRight size={17} />
            </a>
          </div>
          <div className="rounded-3xl bg-slate-950 text-white p-7">
            <BadgeCheck className="text-indigo-300" size={30} />
            <h2 className="text-2xl font-black mt-4">A parte técnica continua forte. Só deixa de ser a primeira coisa que o cliente vê.</h2>
            <div className="grid sm:grid-cols-2 gap-2 mt-5">
              {trustItems.map((item) => (
                <div key={item} className="rounded-xl bg-white/10 border border-white/10 px-3 py-3 text-sm font-semibold">{item}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PricingSection onStart={onStart} />

      <section className="max-w-6xl mx-auto px-4 pb-14">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 text-center">
          <h2 className="text-3xl font-black text-slate-950">Seu documento entra. O trabalho continua.</h2>
          <p className="text-slate-600 mt-3">Comece simples. O DocWallet cresce com a operação.</p>
          <button onClick={onStart} className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold">
            Entrar ou criar conta <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </main>
  );
};
