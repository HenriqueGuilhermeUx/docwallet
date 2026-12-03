import {
  ArrowRight,
  BadgeCheck,
  Brain,
  Building2,
  CheckCircle2,
  FileSignature,
  FileText,
  FolderKanban,
  MessageCircle,
  Receipt,
  Search,
  ShieldCheck,
  Users,
  WalletCards,
} from 'lucide-react';
import { BackendUser } from '../lib/backendSession';

type Props = {
  user?: BackendUser | null;
  onLogin: () => void;
};

type GuideItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof MessageCircle;
  tone: string;
  steps: string[];
  whatsapp?: string[];
  actionLabel: string;
  actionHref: string;
};

const coreCases: GuideItem[] = [
  {
    id: 'receber',
    title: 'Receber e organizar documentos',
    subtitle: 'PDF, foto, contrato, comprovante, recibo, documento pessoal ou arquivo de cliente entram na mesma Inbox.',
    icon: FileText,
    tone: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    steps: [
      'Envie pelo app, computador ou WhatsApp.',
      'O documento fica salvo na sua conta e entra na análise.',
      'O DocWallet identifica o que conseguir: tipo, partes, datas, valores e pontos importantes.',
      'Depois você pode guardar, compartilhar, relacionar à empresa ou transformar em ação.',
    ],
    whatsapp: ['Envie uma foto ou PDF para o WhatsApp vinculado.', 'O arquivo aparece na Inbox da sua conta.'],
    actionLabel: 'Abrir Inbox',
    actionHref: '/',
  },
  {
    id: 'despesas',
    title: 'Enviar comprovantes e despesas de viagem',
    subtitle: 'Funcionários prestam contas pelo WhatsApp sem depender de planilha, e-mail ou pasta compartilhada.',
    icon: Receipt,
    tone: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    steps: [
      'O gestor adiciona o funcionário à empresa em Equipe.',
      'O funcionário vincula seu WhatsApp ao DocWallet.',
      'No WhatsApp, escreve DESPESA e escolhe a empresa, se participar de mais de uma.',
      'Envia foto ou PDF do comprovante. Pode mandar vários em sequência.',
      'O gestor acompanha na aba Equipe → Despesas e aprova ou rejeita.',
      'Consulte relatórios por viagem, funcionário e centro de custo; exporte CSV e revise possíveis duplicidades.',
      'Administradores podem configurar limites por categoria e moeda. Os alertas não rejeitam automaticamente.'
    ],
    whatsapp: [
      'DESPESA',
      'Uber 38,90 | viagem SP | motivo visita cliente',
      'SAIR',
    ],
    actionLabel: 'Abrir despesas da equipe',
    actionHref: '/equipe',
  },
  {
    id: 'contratos',
    title: 'Criar contratos',
    subtitle: 'Comece por um modelo, preencha os dados, gere o documento e siga direto para assinatura.',
    icon: FileSignature,
    tone: 'bg-violet-50 text-violet-700 border-violet-100',
    steps: [
      'Pelo site, escolha um modelo; pelo WhatsApp, escreva CONTRATO e selecione o tipo na lista.',
      'Informe Parte A, Parte B e o objeto/condições principais.',
      'No WhatsApp, confira os dados e confirme a criação da minuta; no site, revise o conteúdo completo.',
      'Depois, leve o documento para o fluxo de assinatura e acompanhe as partes.',
    ],
    whatsapp: [
      'CONTRATO',
      'Escolha o modelo na lista.',
      'Responda Parte A → Parte B → objeto/condições.',
      'Confira os dados, confirme a minuta ou edite as condições antes de criar.'
    ],
    actionLabel: 'Criar contrato',
    actionHref: '/modelos',
  },
  {
    id: 'assinaturas',
    title: 'Enviar documentos para assinatura',
    subtitle: 'Assinatura eletrônica com link individual, OTP, evidências e PDF final.',
    icon: BadgeCheck,
    tone: 'bg-blue-50 text-blue-700 border-blue-100',
    steps: [
      'Selecione o documento e crie a solicitação de assinatura.',
      'Adicione uma ou mais partes.',
      'Envie por WhatsApp ou e-mail.',
      'Acompanhe quem já assinou e quem ainda está pendente.',
      'Quando todos concluírem, baixe ou envie o PDF final assinado.',
    ],
    whatsapp: ['O convite pode sair pelo WhatsApp.', 'Depois da conclusão, o PDF final também pode ser enviado pelo WhatsApp.'],
    actionLabel: 'Abrir assinaturas',
    actionHref: '/assinaturas',
  },
  {
    id: 'inteligencia',
    title: 'Entender documentos e pendências',
    subtitle: 'Use a Intelligence para enxergar datas, valores, obrigações, riscos e o que precisa de atenção.',
    icon: Brain,
    tone: 'bg-amber-50 text-amber-700 border-amber-100',
    steps: [
      'Abra a área Pendências / Inteligência.',
      'Veja vencimentos, alertas e documentos que pedem ação.',
      'Use os dados extraídos para decidir o próximo passo.',
      'Mantenha contratos, recibos, certidões e outros documentos sob acompanhamento.',
    ],
    actionLabel: 'Ver pendências',
    actionHref: '/inteligencia',
  },
  {
    id: 'equipe',
    title: 'Operar com equipe e visão do gestor',
    subtitle: 'Cada pessoa mantém a própria conta, mas pode enviar documentos explicitamente para o workspace da empresa.',
    icon: Users,
    tone: 'bg-slate-100 text-slate-700 border-slate-200',
    steps: [
      'Crie o espaço da empresa.',
      'Adicione funcionários, gestores e administradores.',
      'Crie projetos, missões, obras, clientes ou atendimentos.',
      'Relacione documentos a pessoas e projetos.',
      'O gestor acompanha documentos, pendências e despesas em uma visão consolidada.',
    ],
    actionLabel: 'Abrir equipe',
    actionHref: '/equipe',
  },
  {
    id: 'buscar',
    title: 'Encontrar documentos depois',
    subtitle: 'O arquivo não some em conversa, pasta ou e-mail: fica na Inbox e pode ser localizado pelo contexto da operação.',
    icon: Search,
    tone: 'bg-cyan-50 text-cyan-700 border-cyan-100',
    steps: [
      'Use a busca da Inbox para localizar o arquivo, ou envie BUSCAR seguido de nome, tipo ou emissor pelo WhatsApp vinculado.',
      'Em empresas, use pessoa, projeto, missão ou cliente para organizar o contexto.',
      'Baixe ou compartilhe o original quando precisar.',
    ],
    actionLabel: 'Buscar na Inbox',
    actionHref: '/',
  },
  {
    id: 'automatizar',
    title: 'Automatizar processos documentais',
    subtitle: 'Para operações recorrentes, o DocFlow conecta documentos, revisões, aprovações e assinaturas.',
    icon: FolderKanban,
    tone: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100',
    steps: [
      'Defina o processo que se repete.',
      'Use documentos já existentes ou novos uploads.',
      'Organize etapas, aprovações e handoffs.',
      'Mantenha a trilha do que aconteceu em cada etapa.',
    ],
    actionLabel: 'Abrir automações',
    actionHref: '/docflow',
  },
];

const whatsappCommands = [
  ['MENU', 'Abre a lista de ações do DocWallet no WhatsApp.'],
  ['DOCUMENTO', 'Explica como mandar PDF ou foto para a Inbox.'],
  ['DESPESA', 'Inicia prestação de contas da empresa e recebe vários comprovantes.'],
  ['DESPESAS', 'Mostra as despesas recentes que você enviou.'],
  ['CONTRATO', 'Cria uma minuta: modelo → Parte A → Parte B → condições → revisão e confirmação.'],
  ['CONFIRMAR MINUTA', 'Confirma os dados revisados sem assinar nem enviar a terceiros.'],
  ['EDITAR CONDIÇÕES', 'Permite corrigir os dados de condições antes da confirmação.'],
  ['ASSINATURAS', 'Mostra quantas solicitações de assinatura estão em aberto.'],
  ['PENDENCIAS', 'Resume alertas documentais e assinaturas pendentes.'],
  ['EQUIPE', 'Leva para usuários, projetos, documentos e despesas da empresa.'],
  ['BUSCAR contrato Alpha', 'Busca documentos da sua conta pessoal pelo nome, tipo ou emissor.'],
  ['SAIR', 'Encerra o modo de despesas da empresa.'],
  ['CANCELAR', 'Interrompe uma criação de contrato em andamento.'],
];

const sectorCases = [
  {
    icon: Building2,
    title: 'Imobiliárias e corretores',
    text: 'Documentos de comprador, vendedor, locador e locatário, propostas, vistorias, contratos e assinaturas no mesmo fluxo.',
    flow: 'Cliente manda documentos → corretor organiza → contrato é criado → partes assinam → PDF final fica guardado.',
  },
  {
    icon: WalletCards,
    title: 'Empresas com funcionários em viagem',
    text: 'Comprovantes de hotel, alimentação, Uber, combustível, pedágio e outros gastos chegam pelo WhatsApp e entram na prestação de contas.',
    flow: 'Funcionário escreve DESPESA → envia comprovantes → gestor revisa → aprova ou rejeita.',
  },
  {
    icon: Users,
    title: 'RH e pequenas empresas',
    text: 'Admissões, termos, recibos, políticas internas, documentos de funcionários e assinaturas em uma operação única.',
    flow: 'Funcionário envia → RH acompanha pendências → termos são assinados → evidências ficam preservadas.',
  },
  {
    icon: FileText,
    title: 'Contabilidade e escritórios',
    text: 'Guias, certidões, comprovantes, contratos sociais e documentos de clientes organizados por contexto e responsável.',
    flow: 'Cliente envia → escritório recebe → Intelligence identifica → equipe acompanha o que falta.',
  },
  {
    icon: ShieldCheck,
    title: 'Jurídico e consultorias',
    text: 'Contratos, NDAs, procurações, anexos e documentos de caso com assinatura, vencimentos e histórico.',
    flow: 'Documento entra → é analisado → prazo ou obrigação aparece → assinatura ou próxima ação é disparada.',
  },
  {
    icon: MessageCircle,
    title: 'Prestadores de serviço',
    text: 'Propostas, contratos, aceites, comprovantes e entregas com WhatsApp como canal operacional.',
    flow: 'Cliente conversa no WhatsApp → documento entra → contrato é criado → assinatura → PDF final.',
  },
];

export function UseCasesGuidePage({ user, onLogin }: Props) {
  const logged = Boolean(user);

  return (
    <main className="bg-slate-50 pb-14">
      <section className="bg-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10 lg:py-14 grid lg:grid-cols-[1.05fr_0.95fr] gap-7 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1 text-sm font-bold text-indigo-100">
              <CheckCircle2 size={16} /> {logged ? 'COMO USAR' : 'CASOS DE USO'}
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mt-4 leading-tight">
              {logged ? 'O que você quer resolver hoje?' : 'Documentos entram. O trabalho anda.'}
            </h1>
            <p className="text-slate-300 mt-4 text-base sm:text-lg max-w-3xl leading-relaxed">
              {logged
                ? 'Escolha uma tarefa abaixo e veja o passo a passo. O DocWallet foi desenhado para começar pela necessidade, não pela tecnologia.'
                : 'Do comprovante de uma viagem ao contrato que precisa de assinatura: o DocWallet recebe, entende, organiza e conduz o próximo passo.'}
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              {logged ? (
                <>
                  <a href="/" className="px-5 py-3 rounded-xl bg-white text-slate-950 font-bold">Abrir minha Inbox</a>
                  <a href="/equipe" className="px-5 py-3 rounded-xl bg-white/10 border border-white/10 font-bold">Equipe e despesas</a>
                </>
              ) : (
                <>
                  <button onClick={onLogin} className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold">Experimentar grátis</button>
                  <a href="#setores" className="px-5 py-3 rounded-xl bg-white text-slate-950 font-bold">Ver exemplos por negócio</a>
                </>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-white text-slate-950 p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-wide text-emerald-600">Exemplo: despesa de viagem</p>
            <div className="space-y-3 mt-4">
              {[
                ['1', 'Funcionário', 'Escreve DESPESA no WhatsApp do DocWallet.'],
                ['2', 'Comprovante', 'Manda foto ou PDF do Uber, hotel, refeição ou combustível.'],
                ['3', 'DocWallet', 'Salva, identifica o que conseguir e relaciona à empresa escolhida.'],
                ['4', 'Gestor', 'Vê a despesa no painel e aprova ou rejeita.'],
              ].map(([step, title, text]) => (
                <div key={step} className="flex gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <div className="w-8 h-8 shrink-0 rounded-full bg-emerald-100 text-emerald-700 font-black flex items-center justify-center">{step}</div>
                  <div>
                    <p className="font-black">{title}</p>
                    <p className="text-sm text-slate-600 mt-1">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-black text-indigo-600 uppercase tracking-wide">{logged ? 'Passo a passo' : 'O que dá para fazer'}</p>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 mt-2">
            {logged ? 'Escolha o caso e siga o fluxo.' : 'Uma operação documental inteira, sem complicar a rotina.'}
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 mt-8">
          {coreCases.map((item) => {
            const Icon = item.icon;
            return (
              <article id={item.id} key={item.id} className="rounded-3xl bg-white border border-slate-200 p-6 scroll-mt-24">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 shrink-0 rounded-2xl border flex items-center justify-center ${item.tone}`}>
                    <Icon size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-950">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.subtitle}</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {item.steps.map((step, index) => (
                    <div key={step} className="flex gap-3 text-sm text-slate-700">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-black text-xs">{index + 1}</span>
                      <p className="pt-0.5">{step}</p>
                    </div>
                  ))}
                </div>

                {item.whatsapp?.length ? (
                  <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
                    <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                      <MessageCircle size={17} /> No WhatsApp
                    </div>
                    <div className="mt-2 space-y-1">
                      {item.whatsapp.map((line) => (
                        <p key={line} className="text-sm text-emerald-900">{line}</p>
                      ))}
                    </div>
                  </div>
                ) : null}

                <a href={item.actionHref} className="mt-5 inline-flex items-center gap-2 font-black text-indigo-600">
                  {item.actionLabel} <ArrowRight size={17} />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      <section id="comandos-whatsapp" className="max-w-6xl mx-auto px-4 pb-12">
        <div className="rounded-[2rem] bg-emerald-950 text-white p-7 sm:p-9">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-7">
            <div>
              <div className="inline-flex items-center gap-2 text-emerald-200 font-black text-sm">
                <MessageCircle size={18} /> WHATSAPP OPERACIONAL
              </div>
              <h2 className="text-3xl sm:text-4xl font-black mt-3">O app cabe dentro de uma conversa.</h2>
              <p className="text-emerald-100 mt-4 leading-relaxed">
                Depois de vincular seu número, escreva <strong>MENU</strong> para abrir as opções interativas. Você também pode usar os comandos diretamente.
              </p>
              <div className="mt-6 rounded-2xl bg-white/10 border border-white/10 p-4">
                <div className="flex gap-3">
                  <ShieldCheck className="text-emerald-300 shrink-0" size={22} />
                  <div>
                    <p className="font-black">Documento pessoal continua pessoal.</p>
                    <p className="text-sm text-emerald-100 mt-1">
                      Um PDF ou foto comum vai para sua Inbox. Ele só entra no workspace da empresa quando você inicia explicitamente <strong>DESPESA</strong> ou compartilha com a equipe.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2">
              {whatsappCommands.map(([command, description]) => (
                <div key={command} className="rounded-2xl bg-white text-slate-950 p-4">
                  <code className="text-sm font-black text-emerald-700">{command}</code>
                  <p className="text-sm text-slate-600 mt-2">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="setores" className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="max-w-3xl">
            <p className="text-sm font-black text-indigo-600 uppercase tracking-wide">Casos de uso por negócio</p>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 mt-2">O mesmo motor se adapta à rotina de cada equipe.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {sectorCases.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="rounded-3xl bg-slate-50 border border-slate-200 p-6">
                  <Icon className="text-indigo-600" size={28} />
                  <h3 className="font-black text-xl text-slate-950 mt-4">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{item.text}</p>
                  <div className="mt-5 rounded-2xl bg-white border border-slate-200 p-4">
                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">Fluxo típico</p>
                    <p className="text-sm text-slate-700 mt-2 leading-relaxed">{item.flow}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="rounded-[2rem] bg-indigo-600 text-white p-7 sm:p-10 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <h2 className="text-3xl font-black">{logged ? 'Ainda não sabe qual fluxo usar?' : 'Comece pelo documento que já está na sua mão.'}</h2>
            <p className="text-indigo-100 mt-3 max-w-3xl">
              {logged
                ? 'Mande o documento para a Inbox. O próximo passo pode ser organizar, analisar, relacionar à empresa, criar um contrato ou enviar para assinatura.'
                : 'Você não precisa configurar uma operação inteira antes. Entre, mande um arquivo e veja o DocWallet transformar documento em próxima ação.'}
            </p>
          </div>
          {logged ? (
            <a href="/" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-700 font-black">
              Abrir Inbox <ArrowRight size={17} />
            </a>
          ) : (
            <button onClick={onLogin} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-700 font-black">
              Criar conta <ArrowRight size={17} />
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
