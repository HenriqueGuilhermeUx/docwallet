import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  FileText,
  FolderCheck,
  Hash,
  Link2,
  MessageCircle,
  Minus,
  PenLine,
  Plus,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import '../landing.css';
import {
  brl,
  clampSeats,
  Cycle,
  limitsFor,
  PACKS,
  PlanInfo,
  PLANS,
  priceFor,
  TRIAL_DAYS,
} from '../lib/pricing';

type Props = {
  onStart: () => void; // criar conta
  onLogin: () => void; // entrar
};

// ---------------------------------------------------------------------------
// Públicos: nicho não é limitado — quem escolhe é o cliente. Cada perfil
// mostra os documentos típicos, o uso no dia a dia e, quando faz sentido,
// um produto irmão do ecossistema (sem spam: um por perfil, no rodapé do
// painel).
// ---------------------------------------------------------------------------

type Audience = {
  id: string;
  label: string;
  headline: string;
  pain: string;
  docs: string[];
  uses: string[];
  example: string;
  crossSell?: { text: string; href?: string };
};

const AUDIENCES: Audience[] = [
  {
    id: 'prestadoras',
    label: 'Prestadoras com equipe na rua',
    headline: 'O comprovante sai da rua e cai organizado no escritório',
    pain: 'Técnico, instalador e vendedor mandam foto de comprovante e contrato assinado no WhatsApp de quem estiver na frente. No fim do mês, ninguém sabe onde está o quê.',
    docs: ['Comprovantes de despesa', 'Ordens de serviço', 'Contratos com cliente', 'Notas e recibos'],
    uses: [
      'A equipe manda a foto no número do DocWallet; vira despesa com valor, data e categoria para aprovar.',
      'Contrato de prestação de serviço gerado no modelo e enviado para assinar por link.',
      'Pendências num painel só: despesa esperando aprovação, contrato esperando assinatura.',
    ],
    example: 'Exemplo: o técnico termina a instalação, fotografa a ordem de serviço assinada e manda no WhatsApp. O escritório vê o documento guardado, sem pedir a foto de novo no grupo.',
    crossSell: { text: 'Atendimento e vendas no WhatsApp com IA: conheça o SmartBots.', href: 'https://smartbots.club' },
  },
  {
    id: 'clinicas',
    label: 'Clínicas e consultórios',
    headline: 'A papelada administrativa da clínica, sob controle',
    pain: 'Alvará, certificado, contrato de convênio e termo de consentimento vencem em datas diferentes — e a recepção descobre na véspera da fiscalização.',
    docs: ['Alvarás e licenças', 'Certificados', 'Contratos e convênios', 'Termos e consentimentos'],
    uses: [
      'Documento administrativo guardado e classificado, com vencimento visível nas pendências.',
      'Termo gerado e enviado para assinatura eletrônica ou ICP-Brasil quando exigido.',
      'Compartilhamento por link com prazo, sem mandar arquivo solto por e-mail.',
    ],
    example: 'Exemplo: a recepção fotografa o alvará renovado e manda no WhatsApp. Ele fica guardado com a data de vencimento visível nas pendências da clínica.',
    crossSell: { text: 'Prontuário e telemedicina são com o MyDataMed, produto irmão do DocWallet.' },
  },
  {
    id: 'sindicos',
    label: 'Síndicos e administradoras',
    headline: 'Ata, certidão e contrato do condomínio sem caçar em pasta',
    pain: 'Cada condomínio tem sua pilha: atas, certidões que vencem, contratos de prestadores e documentos de moradores espalhados em e-mail e WhatsApp.',
    docs: ['Atas de assembleia', 'Certidões', 'Contratos de prestadores', 'Documentos de moradores'],
    uses: [
      'Prestador manda o documento no WhatsApp; fica guardado e organizado por condomínio.',
      'Vencimentos de certidão e contrato ficam visíveis nas pendências, com a data ao lado.',
      'Link ou QR com prazo para compartilhar ata e documento com quem precisa ver.',
    ],
    example: 'Exemplo: a administradora recebe a ata assinada em PDF, encaminha para o DocWallet e compartilha com os moradores por link com prazo.',
    crossSell: { text: 'Gestão do dia a dia do síndico profissional: conheça o SindCopilot.', href: 'https://sindcopilot.com' },
  },
  {
    id: 'advogados',
    label: 'Advogados e escritórios',
    headline: 'Documento do cliente organizado, contrato pronto para assinar',
    pain: 'Cliente manda RG, contrato e comprovante em foto torta no WhatsApp pessoal do advogado. Organizar isso por caso consome a hora que devia ser jurídica.',
    docs: ['Documentos do cliente', 'Contratos e procurações', 'Comprovantes', 'Peças e anexos'],
    uses: [
      'Cliente envia pelo WhatsApp; o arquivo fica guardado com hash e classificado.',
      'Contrato gerado a partir de modelo e assinado eletronicamente ou com ICP-Brasil sobre o PDF.',
      'Busca pelo nome na conversa: "cadê o contrato do João?" sem abrir pasta nenhuma.',
    ],
    example: 'Exemplo: o cliente manda os documentos pelo WhatsApp, o escritório gera o contrato de honorários pelo modelo e envia o link para assinar.',
    crossSell: { text: 'Inteligência preditiva para o seu processo: conheça o NexJud.', href: 'https://nexjudsolucoes.com.br' },
  },
  {
    id: 'autonomos',
    label: 'Autônomos',
    headline: 'Sua empresa de uma pessoa, com a papelada em ordem',
    pain: 'Proposta, contrato, nota e comprovante moram na galeria do celular. Quando o cliente pede de novo, começa a caça.',
    docs: ['Propostas e contratos', 'Notas e recibos', 'Comprovantes', 'Documentos pessoais e da empresa'],
    uses: [
      'Manda a foto ou o PDF no WhatsApp e esquece: fica guardado, lido e classificado.',
      'Contrato simples gerado e assinado por link, sem imprimir nada.',
      'Pendências e vencimentos num lugar só, consultáveis na própria conversa.',
    ],
    example: 'Exemplo: você fecha um serviço, gera o contrato simples, manda o link de assinatura e guarda a nota e o comprovante no mesmo lugar.',
    crossSell: { text: 'Marketing e conteúdo para divulgar seu trabalho: conheça o Modo.', href: 'https://trymodo.com.br' },
  },
  {
    id: 'contabeis',
    label: 'Escritórios contábeis',
    headline: 'Documento de cliente chegando organizado, não em enxurrada',
    pain: 'Dezenas de clientes mandando nota, extrato e contrato no mesmo WhatsApp, sem padrão nenhum — e o fechamento do mês pagando o preço.',
    docs: ['Notas fiscais', 'Extratos e comprovantes', 'Contratos dos clientes', 'Certidões'],
    uses: [
      'Cada documento que chega pelo WhatsApp é guardado e classificado por tipo.',
      'Busca por nome, tipo ou texto lido, em vez de rolar conversa antiga.',
      'Compartilhamento com prazo para devolver documento ao cliente com controle.',
    ],
    example: 'Exemplo: o cliente manda a nota do mês pelo WhatsApp; ela fica guardada e classificada, e no fechamento você busca por nome ou tipo em vez de rolar a conversa.',
  },
  {
    id: 'empresas',
    label: 'Empresas em geral',
    headline: 'A documentação da empresa inteira num fluxo só',
    pain: 'RH, financeiro e operação cada um com sua pasta, seu e-mail e seu WhatsApp. Documento importante vira lenda: todo mundo sabe que existe, ninguém acha.',
    docs: ['Contratos', 'Documentos societários', 'Comprovantes e despesas', 'Certificados e licenças'],
    uses: [
      'Equipe manda pelo WhatsApp do DocWallet; o escritório vê tudo num painel.',
      'Assinatura eletrônica para o dia a dia e ICP-Brasil quando o documento exige certificado.',
      'Usuários por plano, com franquias claras de documentos, assinaturas e mensagens.',
    ],
    example: 'Exemplo: o financeiro recebe o comprovante da equipe pelo WhatsApp, aprova a despesa no painel e o contrato do fornecedor fica guardado com vencimento à vista.',
    crossSell: { text: 'Marketing operado com IA para a sua empresa: conheça o Modo.', href: 'https://trymodo.com.br' },
  },
];

function Logo() {
  return (
    <a href="/" className="inline-flex items-center gap-2.5" aria-label="DocWallet, página inicial">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect x="3" y="5" width="22" height="26" rx="4" fill="#1c2230" />
        <rect x="9" y="3" width="22" height="26" rx="4" fill="#3046e0" />
        <path d="M14 16.5l3.2 3.2L25 12" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="dw-display text-[22px] font-extrabold">DocWallet</span>
    </a>
  );
}

const FLOW = [
  {
    id: 'whatsapp',
    label: '1 · WhatsApp',
    title: 'A equipe manda foto ou PDF',
    text: 'Do WhatsApp que já usa, para o número compartilhado do DocWallet. O vínculo é por código, feito uma vez depois do cadastro.',
  },
  {
    id: 'organizado',
    label: '2 · Organizado',
    title: 'Guardado, lido e classificado',
    text: 'PDF com texto é lido direto; foto passa por OCR. Regras de classificação identificam o tipo e extraem valor e datas quando aparecem — você confere e corrige no painel.',
  },
  {
    id: 'vencimento',
    label: '3 · Vencimento',
    title: 'Pendências e vencimentos à vista',
    text: 'O que vence e o que falta assinar fica num painel só, e dá para consultar na própria conversa. Sem depender da memória de ninguém.',
  },
  {
    id: 'assinatura',
    label: '4 · Assinatura',
    title: 'Assina por link, sem imprimir',
    text: 'Eletrônica com evidências para o dia a dia ou ICP-Brasil com certificado sobre o PDF. Quem assina recebe o link e assina pelo celular, sem conta no DocWallet.',
  },
] as const;

function FlowDemo() {
  const [stage, setStage] = useState<(typeof FLOW)[number]['id']>('whatsapp');
  const active = FLOW.find((f) => f.id === stage) || FLOW[0];

  return (
    <figure className="dw-chat" aria-label="Demonstração ilustrativa do fluxo do DocWallet: WhatsApp, documento organizado, vencimento e assinatura">
      <div className="dw-chat-head">
        <span className="w-9 h-9 rounded-full bg-[#3046e0] text-white grid place-items-center font-bold" aria-hidden="true">D</span>
        <div className="leading-tight">
          <p className="font-bold text-[15px]">DocWallet</p>
          <p className="text-[12px] text-[#4a5263]">número compartilhado, no seu WhatsApp</p>
        </div>
      </div>

      <div className="dw-flow-tabs" role="group" aria-label="Etapas do fluxo">
        {FLOW.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f.id === stage}
            onClick={() => setStage(f.id)}
            className={f.id === stage ? 'dw-flow-tab dw-flow-tab-on' : 'dw-flow-tab'}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="dw-flow-panel" hidden={stage !== 'whatsapp'}>
        <div className="dw-bubble dw-bubble-me">
          <div className="dw-receipt-photo mb-2" aria-hidden="true">
            <i style={{ width: '60%' }} /><i style={{ width: '85%' }} /><i style={{ width: '40%' }} /><i style={{ width: '75%' }} />
            <i style={{ width: '50%', background: '#1c2230' }} />
          </div>
          contrato assinado do cliente novo
          <span className="dw-time">14:01</span>
        </div>
        <div className="dw-bubble dw-bubble-bot">
          Recebi e guardei. Estou lendo e classificando para você conferir.
          <span className="dw-time">14:01</span>
        </div>
      </div>

      <div className="dw-flow-panel" hidden={stage !== 'organizado'}>
        <div className="dw-expense">
          <p className="text-[13px] text-[#4a5263]">Documento guardado</p>
          <p className="font-bold mt-0.5">Contrato de prestação de serviço</p>
          <dl className="dw-flow-meta">
            <div><dt>Tipo</dt><dd>Contrato</dd></div>
            <div><dt>Vencimento lido</dt><dd>daqui a 12 meses</dd></div>
            <div><dt>Integridade</dt><dd>hash registrado</dd></div>
          </dl>
          <span className="dw-stamp" aria-hidden="true">GUARDADO</span>
        </div>
        <p className="text-[14px] text-[#4a5263]">Leitura por OCR e regras — foto ruim pode errar, por isso tudo fica visível para conferir.</p>
      </div>

      <div className="dw-flow-panel" hidden={stage !== 'vencimento'}>
        <div className="dw-bubble dw-bubble-me">pendências<span className="dw-time">09:12</span></div>
        <div className="dw-expense">
          <p className="text-[13px] text-[#4a5263]">Nas suas pendências</p>
          <ul className="dw-flow-list">
            <li><Clock size={16} aria-hidden="true" /> Contrato do cliente novo vence em 30 dias</li>
            <li><PenLine size={16} aria-hidden="true" /> 1 contrato aguardando assinatura</li>
            <li><Check size={16} aria-hidden="true" /> Nenhuma despesa esperando aprovação</li>
          </ul>
        </div>
        <p className="text-[14px] text-[#4a5263]">O mesmo painel aparece na web, para a equipe inteira ver.</p>
      </div>

      <div className="dw-flow-panel" hidden={stage !== 'assinatura'}>
        <div className="dw-expense">
          <p className="text-[13px] text-[#4a5263]">Link de assinatura enviado</p>
          <p className="font-bold mt-0.5">Contrato de prestação de serviço</p>
          <ul className="dw-flow-list">
            <li><Check size={16} aria-hidden="true" /> Assinatura eletrônica com evidências</li>
            <li><ShieldCheck size={16} aria-hidden="true" /> Ou ICP-Brasil com certificado, sobre o PDF</li>
            <li><MessageCircle size={16} aria-hidden="true" /> Quem assina não precisa de conta</li>
          </ul>
          <span className="dw-stamp" aria-hidden="true">ASSINADO</span>
        </div>
        <p className="text-[14px] text-[#4a5263]">Depois de assinado, o documento volta guardado no mesmo lugar.</p>
      </div>

      <div className="dw-flow-caption" aria-live="polite">
        <p className="font-bold">{active.title}</p>
        <p className="text-[14px] text-[#4a5263] mt-1">{active.text}</p>
      </div>
      <figcaption className="text-[12px] text-[#4a5263] mt-3">
        Exemplo ilustrativo do fluxo, sem dados reais. Toque nas etapas para ver cada parte.
      </figcaption>
    </figure>
  );
}

function AudienceSelector({ onStart }: { onStart: () => void }) {
  const [activeId, setActiveId] = useState(AUDIENCES[0].id);

  return (
    <section id="para-quem" className="max-w-6xl mx-auto px-5 py-20 sm:py-24" aria-labelledby="para-quem-titulo">
      <h2 id="para-quem-titulo" className="text-[40px] sm:text-[56px] font-extrabold max-w-[20ch]">
        Para quem é? Você escolhe.
      </h2>
      <p className="mt-4 text-[#4a5263] text-lg max-w-[62ch]">
        O DocWallet não é só para um tipo de empresa. Toque no seu perfil e veja como ele entra na sua rotina.
      </p>

      <div className="dw-chip-row mt-8" role="group" aria-label="Escolha o seu perfil">
        {AUDIENCES.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={a.id === activeId}
            onClick={() => setActiveId(a.id)}
            className={`min-h-11 px-4 rounded-full border-2 font-bold text-[15px] whitespace-nowrap shrink-0 transition-colors ${
              a.id === activeId
                ? 'bg-[#1c2230] text-white border-[#1c2230]'
                : 'bg-white text-[#1c2230] border-[#d9dcd3] hover:border-[#1c2230]'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {AUDIENCES.map((a) => (
        <article
          key={a.id}
          hidden={a.id !== activeId}
          className="mt-8 bg-white border border-[#d9dcd3] rounded-[24px] p-6 sm:p-10 grid lg:grid-cols-[5fr_7fr] gap-10"
        >
          <div>
            <h3 className="text-[28px] sm:text-[34px] font-extrabold">{a.headline}</h3>
            <p className="mt-4 text-[#4a5263]">{a.pain}</p>
            <p className="mt-6 font-bold text-[14px] uppercase tracking-wide text-[#4a5263]">Documentos típicos</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {a.docs.map((doc) => (
                <li key={doc} className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f6f2] border border-[#d9dcd3] px-3 py-1.5 text-[14px] font-semibold">
                  <FileText size={15} aria-hidden="true" /> {doc}
                </li>
              ))}
            </ul>
            <button type="button" onClick={onStart} className="dw-btn dw-btn-primary mt-8">
              Testar grátis por {TRIAL_DAYS} dias <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className="mt-3 text-[13px] text-[#4a5263]">Sem cartão. Você escolhe o plano depois.</p>
          </div>
          <div>
            <p className="font-bold text-[14px] uppercase tracking-wide text-[#4a5263]">Como entra na rotina</p>
            <ul className="mt-3 space-y-4">
              {a.uses.map((use) => (
                <li key={use} className="flex gap-3">
                  <Check size={20} className="text-[#0e7c57] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{use}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-[16px] bg-[#f5f6f2] border border-[#d9dcd3] p-4 text-[15px]">{a.example}</p>
            {a.crossSell && (
              <p className="mt-6 border-t border-[#ecede7] pt-4 text-[14px] text-[#4a5263]">
                {a.crossSell.href ? (
                  <a href={a.crossSell.href} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4 hover:text-[#3046e0]">
                    {a.crossSell.text}
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                ) : (
                  a.crossSell.text
                )}
              </p>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

const STEPS = [
  {
    icon: MessageCircle,
    title: '1. Manda foto ou PDF no WhatsApp',
    text: 'Você e sua equipe usam o número compartilhado do DocWallet. O vínculo é por código, feito uma vez depois do cadastro — ninguém instala nada.',
  },
  {
    icon: FolderCheck,
    title: '2. Ele lê e organiza',
    text: 'Texto de PDF é lido direto; foto passa por OCR. Regras de classificação identificam o tipo do documento e extraem o que dá: valor, datas, vencimento, partes. Sem mágica — e você confere no painel.',
  },
  {
    icon: Clock,
    title: '3. Pendências e vencimentos à vista',
    text: 'O que vence, o que falta assinar e a despesa esperando aprovação ficam num painel só — e dá para perguntar na própria conversa, com o comando de pendências.',
  },
  {
    icon: PenLine,
    title: '4. Assina quando precisa',
    text: 'Assinatura eletrônica com evidências para o dia a dia, ou ICP-Brasil com certificado digital sobre o PDF, quando o documento exige assinatura qualificada.',
  },
];

const FEATURES = [
  {
    icon: FileText,
    title: 'Geração de contratos',
    text: 'Escolha o modelo, preencha as partes e valores, ajuste as cláusulas e envie para assinar por link. O contrato assinado fica guardado junto dos outros documentos — dá para começar pelo contrato, se for a sua porta de entrada.',
    href: '/modelos',
    hrefLabel: 'Ver modelos de contrato',
  },
  {
    icon: PenLine,
    title: 'Assinatura eletrônica e ICP-Brasil',
    text: 'Eletrônica com registro de quem assinou, quando e o código do documento. ICP-Brasil com certificado digital (A1, A3 ou nuvem) aplicada sobre o PDF. Quem assina recebe link e assina pelo celular, sem conta no DocWallet.',
  },
  {
    icon: QrCode,
    title: 'Compartilhar por link ou QR',
    text: 'Link com prazo de validade e limite de acessos, QR code para o balcão ou para a pasta do cliente — e revogação quando não quiser mais compartilhar.',
  },
  {
    icon: Hash,
    title: 'Prova de integridade (bônus)',
    text: 'Cada documento tem hash SHA-256; quando registrado, o hash é ancorado numa transação da rede Polygon. É uma prova técnica de que o arquivo não mudou — um bônus de integridade, não um carimbo de cartório.',
    href: '/validar-documento',
    hrefLabel: 'Validar um documento grátis',
  },
];

function PriceCell({ plan, cycle, seats }: { plan: PlanInfo; cycle: Cycle; seats: number }) {
  const price = priceFor(plan, cycle, seats);
  if (price == null) return <p className="dw-display text-[28px] font-extrabold">Sob consulta</p>;
  if (price === 0) return <p className="dw-display text-[28px] font-extrabold">R$ 0</p>;
  const perMonth = cycle === 'annual' ? Math.round(price / 12) : price;
  return (
    <div>
      <p className="dw-display text-[28px] font-extrabold">
        {brl(perMonth)}
        <span className="text-[14px] font-semibold text-[#4a5263]"> /mês</span>
      </p>
      {cycle === 'annual' && <p className="text-[13px] text-[#4a5263]">equivale a {brl(perMonth)}/mês · {brl(price)} por ano no Pix (10x o mensal)</p>}
    </div>
  );
}

function SeatStepper({ seats, setSeats }: { seats: number; setSeats: (n: number) => void }) {
  return (
    <div className="mt-3">
      <p className="text-[13px] text-[#4a5263] mb-1" id="seat-label">Usuários</p>
      <div className="inline-flex items-center rounded-full border border-[#d9dcd3] bg-white" role="group" aria-labelledby="seat-label">
        <button type="button" className="w-10 h-10 grid place-items-center disabled:opacity-30" onClick={() => setSeats(clampSeats(seats - 1))} disabled={seats <= 5} aria-label="Menos um usuário">
          <Minus size={16} />
        </button>
        <span className="w-10 text-center font-bold tabular-nums" aria-live="polite">{seats}</span>
        <button type="button" className="w-10 h-10 grid place-items-center" onClick={() => setSeats(clampSeats(seats + 1))} aria-label="Mais um usuário">
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

const fmtDocs = (v: number | null) => (v == null ? 'sob medida' : `até ${v.toLocaleString('pt-BR')}`);
const fmtQuota = (v: number | null, zero = 'não incluso') =>
  v == null ? 'sob medida' : v === 0 ? zero : v.toLocaleString('pt-BR');

function Pricing({ onStart }: { onStart: () => void }) {
  const [cycle, setCycle] = useState<Cycle>('monthly');
  const [seats, setSeats] = useState(5);

  return (
    <section id="precos" className="max-w-6xl mx-auto px-5 pt-8 pb-20 sm:pb-28" aria-labelledby="precos-titulo">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h2 id="precos-titulo" className="text-[40px] sm:text-[56px] font-extrabold">Planos por tamanho de operação</h2>
          <p className="mt-4 text-[#4a5263] text-lg">
            Toda conta nova começa com {TRIAL_DAYS} dias grátis, sem cartão. Depois você escolhe o plano — ou fica no Grátis.
            Pagamento por Pix; o anual sai pelo preço de 10 meses.
          </p>
        </div>
        <div className="dw-toggle" role="group" aria-label="Forma de pagamento">
          <button type="button" aria-pressed={cycle === 'monthly'} onClick={() => setCycle('monthly')}>Mensal</button>
          <button type="button" aria-pressed={cycle === 'annual'} onClick={() => setCycle('annual')}>Anual, 2 meses grátis</button>
        </div>
      </div>

      <div className="mt-10 grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {PLANS.map((p) => {
          const limits = limitsFor(p, seats);
          return (
            <article
              key={p.id}
              className={`rounded-[22px] p-6 bg-white flex flex-col ${p.featured ? 'border-2 border-[#3046e0]' : 'border border-[#d9dcd3]'}`}
            >
              {p.featured && (
                <p className="self-start text-[12px] font-extrabold uppercase tracking-wide bg-[#3046e0] text-white rounded-full px-2.5 py-1 mb-3">
                  Para equipes
                </p>
              )}
              <h3 className="text-[24px] font-extrabold">{p.name}</h3>
              <p className="text-[14px] text-[#4a5263] mt-1 min-h-[63px]">{p.tagline}</p>
              <div className="mt-3">
                <PriceCell plan={p} cycle={cycle} seats={seats} />
              </div>
              {p.id === 'team' && <SeatStepper seats={seats} setSeats={setSeats} />}
              <dl className="mt-5 text-[14px] flex-1">
                {[
                  ['Documentos ativos', fmtDocs(p.limits.documents)],
                  ['Usuários', p.id === 'team' ? `${seats} (5 inclusos)` : p.seats == null ? 'sob medida' : String(p.seats)],
                  ['Assinaturas ICP-Brasil/mês', fmtQuota(limits.icp)],
                  ['Assinaturas eletrônicas/mês', fmtQuota(limits.signatures)],
                  ['WhatsApp (mensagens/mês)', fmtQuota(limits.whatsapp)],
                  ['Equipe e despesas', p.workspace ? 'incluso' : '—'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3 py-2 border-b border-[#ecede7] last:border-0">
                    <dt className="text-[#4a5263]">{label}</dt>
                    <dd className="text-right font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5">
                {p.id === 'business' ? (
                  <a className="dw-btn dw-btn-sm border-2 border-[#1c2230] w-full" href="mailto:corporate@alternativeventures.com.br?subject=DocWallet%20Business">
                    Fale conosco
                  </a>
                ) : (
                  <button
                    type="button"
                    className={`dw-btn dw-btn-sm w-full ${p.featured ? 'dw-btn-primary' : 'border-2 border-[#1c2230]'}`}
                    onClick={onStart}
                    aria-label={p.id === 'free' ? 'Criar conta grátis' : `Testar o plano ${p.name} grátis por ${TRIAL_DAYS} dias`}
                  >
                    {p.id === 'free' ? 'Criar conta grátis' : `Testar ${TRIAL_DAYS} dias grátis`}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 grid md:grid-cols-[1fr_2fr] gap-6 border-t-2 border-[#1c2230] pt-6">
        <p className="font-bold text-lg">Precisa de mais?</p>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[15px]">
          {PACKS.map((pack) => (
            <li key={pack.id}>
              <span className="font-bold">{pack.label}</span>
              <br />
              <span className="text-[#4a5263]">{brl(pack.price)} · {pack.note}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-[13px] text-[#4a5263]">
        Mensagens de WhatsApp contam nos dois sentidos (o que você manda e a resposta).
      </p>
      <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[14px] font-semibold">
        {[
          `${TRIAL_DAYS} dias grátis, sem cartão`,
          'Pagamento por Pix, sem renovação automática',
          'Depois do teste, plano pago ou Grátis — você decide',
          'Usuário extra no Empresa: +R$ 14,90/mês',
        ].map((item) => (
          <li key={item} className="flex gap-2 items-start bg-white border border-[#d9dcd3] rounded-[14px] px-3.5 py-3">
            <Check size={17} className="text-[#0e7c57] shrink-0 mt-0.5" aria-hidden="true" /> {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

const FAQ = [
  {
    q: 'Preciso instalar alguma coisa?',
    a: 'Não. Você cria a conta no navegador e liga seu WhatsApp com um código. A equipe usa o WhatsApp que já tem.',
  },
  {
    q: 'O número de WhatsApp é meu ou do DocWallet?',
    a: 'É um número compartilhado do DocWallet. Você vincula o seu número pessoal ou da empresa por código, e é por esse vínculo que seus documentos caem na sua conta — separados dos de qualquer outra empresa.',
  },
  {
    q: 'Como o DocWallet lê os documentos?',
    a: 'PDF com texto é lido direto; foto de documento passa por OCR (leitura de imagem). Depois, regras de classificação identificam o tipo — contrato, comprovante, certidão — e extraem valor e datas quando aparecem no texto. Leitura automática pode errar em foto ruim ou documento fora do padrão, por isso tudo fica visível para você conferir e corrigir.',
  },
  {
    q: 'A assinatura tem validade?',
    a: 'A assinatura eletrônica registra evidências de quem assinou, quando e qual documento. A ICP-Brasil usa certificado digital, que é a assinatura qualificada prevista na legislação brasileira. Qual delas o seu documento exige depende do caso e de quem vai recebê-lo — o DocWallet não promete validade cartorial nem substitui orientação jurídica.',
  },
  {
    q: 'Quem assina precisa ter conta?',
    a: 'Não. A pessoa recebe um link por WhatsApp ou e-mail e assina pelo celular.',
  },
  {
    q: 'O que é esse registro em blockchain?',
    a: 'Um bônus de integridade: o hash (impressão digital) do arquivo pode ser ancorado numa transação da rede Polygon, o que ajuda a provar depois que o arquivo não foi alterado. O conteúdo do documento não vai para a rede — só o hash.',
  },
  {
    q: 'E depois dos dias grátis?',
    a: `Você escolhe um plano e paga por Pix, ou fica no Grátis com o que já guardou. Sem cartão no cadastro e sem renovação automática.`,
  },
  {
    q: 'E se a leitura automática errar?',
    a: 'Pode errar, principalmente em foto torta, escura ou documento fora do padrão. Por isso o documento guardado mostra o que foi lido — tipo, valor e datas — para você conferir e corrigir no painel. O arquivo original fica guardado do mesmo jeito.',
  },
  {
    q: 'Posso começar só pelos contratos?',
    a: 'Sim. Muita gente entra gerando o contrato pelo modelo e enviando para assinar. Depois, os documentos que chegam pelo WhatsApp vão para o mesmo lugar, com pendências e vencimentos.',
  },
  {
    q: 'Meus documentos ficam expostos para outras empresas?',
    a: 'Não. Cada conta enxerga só os próprios documentos e os da sua equipe. Compartilhamento é por link com prazo, que você pode revogar. Você pode excluir conta e dados quando pedir.',
  },
];

export function LandingPage({ onStart, onLogin }: Props) {
  return (
    <div className="dw-landing min-h-screen">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:px-4 focus:py-2 focus:font-bold">
        Pular para o conteúdo
      </a>
      <header className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden md:flex items-center gap-7 text-[15px] font-semibold" aria-label="Principal">
          <a href="#para-quem" className="hover:text-[#3046e0]">Para quem é</a>
          <a href="#como-funciona" className="hover:text-[#3046e0]">Como funciona</a>
          <a href="#recursos" className="hover:text-[#3046e0]">Recursos</a>
          <a href="#precos" className="hover:text-[#3046e0]">Planos</a>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onLogin} className="dw-btn px-4 font-semibold">Entrar</button>
          <button type="button" onClick={onStart} className="dw-btn dw-btn-primary px-4 sm:px-6">Testar grátis</button>
        </div>
      </header>
      <nav className="dw-chip-row max-w-6xl mx-auto px-5 md:hidden" aria-label="Seções da página">
        {[
          ['#para-quem', 'Para quem é'],
          ['#como-funciona', 'Como funciona'],
          ['#recursos', 'Recursos'],
          ['#precos', 'Planos'],
          ['#faq', 'Perguntas'],
        ].map(([href, label]) => (
          <a key={href} href={href} className="shrink-0 whitespace-nowrap font-semibold text-[15px] py-2 underline-offset-4 hover:underline">
            {label}
          </a>
        ))}
      </nav>

      <main id="conteudo">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-5 pt-8 pb-20 sm:pt-14 sm:pb-28 grid lg:grid-cols-[7fr_5fr] gap-14 items-center">
          <div>
            <p className="font-bold text-[#3046e0] uppercase tracking-wide text-[14px]">DocWallet · documentos pelo WhatsApp</p>
            <h1 className="mt-3 text-[44px] sm:text-[68px] lg:text-[76px] font-extrabold">
              A documentação da empresa que se organiza sozinha.
            </h1>
            <p className="mt-7 text-[19px] sm:text-[21px] text-[#4a5263] max-w-[42ch]">
              Sua equipe manda foto ou PDF no WhatsApp. O DocWallet guarda, lê, classifica, mostra pendências e
              vencimentos — e assina, eletrônica ou ICP-Brasil, quando o documento pede.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button type="button" onClick={onStart} className="dw-btn dw-btn-primary text-[17px] min-h-[3.4rem] px-7">
                Testar grátis por {TRIAL_DAYS} dias
              </button>
              <a href="#como-funciona" className="dw-btn-quiet font-bold">Ver como funciona</a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-semibold">
              {['Sem cartão', 'Sem instalar nada', 'Pix, sem renovação automática', 'Quem assina não precisa de conta'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check size={16} className="text-[#0e7c57]" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] text-[#4a5263]">
              Depois do cadastro você liga seu WhatsApp com um código e manda o primeiro documento. Ou{' '}
              <a href="#para-quem" className="font-semibold underline underline-offset-4">veja o seu perfil</a>{' '}
              — prestadora, clínica, síndico, advogado, autônomo, contábil ou empresa.
            </p>
          </div>
          <FlowDemo />
        </section>

        <AudienceSelector onStart={onStart} />

        {/* Como funciona */}
        <section id="como-funciona" className="bg-[#1c2230] text-[#f3f4f0]" aria-labelledby="como-funciona-titulo">
          <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28">
            <h2 id="como-funciona-titulo" className="text-[40px] sm:text-[56px] font-extrabold max-w-[18ch]">
              Como funciona no WhatsApp
            </h2>
            <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {STEPS.map((step) => (
                <li key={step.title} className="border-t-2 border-[#f3f4f0] pt-5">
                  <step.icon size={28} aria-hidden="true" className="text-[#ffe76a]" />
                  <p className="dw-display text-[22px] font-bold mt-3">{step.title}</p>
                  <p className="mt-2 text-[#c9ccd4] text-[15px]">{step.text}</p>
                </li>
              ))}
            </ol>
            <button type="button" onClick={onStart} className="dw-btn mt-12 bg-white text-[#1c2230] hover:bg-[#e9ebe4]">
              Criar conta e ligar meu WhatsApp
            </button>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="max-w-6xl mx-auto px-5 py-20 sm:py-24" aria-labelledby="recursos-titulo">
          <h2 id="recursos-titulo" className="text-[40px] sm:text-[56px] font-extrabold">Além de guardar, resolve</h2>
          <div className="mt-12 grid sm:grid-cols-2 gap-6">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="bg-white border border-[#d9dcd3] rounded-[22px] p-6 sm:p-8">
                <feature.icon size={28} aria-hidden="true" className="text-[#3046e0]" />
                <h3 className="text-[24px] font-extrabold mt-3">{feature.title}</h3>
                <p className="mt-2 text-[#4a5263]">{feature.text}</p>
                {feature.href && (
                  <a href={feature.href} className="inline-flex items-center gap-1.5 mt-4 font-bold underline underline-offset-4 hover:text-[#3046e0]">
                    <Link2 size={16} aria-hidden="true" /> {feature.hrefLabel}
                  </a>
                )}
              </article>
            ))}
          </div>
          <p className="mt-8 flex items-start gap-3 text-[#4a5263] max-w-[72ch]">
            <ShieldCheck size={22} aria-hidden="true" className="text-[#0e7c57] shrink-0 mt-0.5" />
            <span>
              Documento de cliente e de funcionário é dado sensível: cada conta vê só o que é seu, compartilhamento
              tem prazo e pode ser revogado, e você pode excluir conta e dados quando pedir. Veja a{' '}
              <a href="/privacy" className="font-semibold underline underline-offset-4">política de privacidade</a>.
            </span>
          </p>
        </section>

        <Pricing onStart={onStart} />

        {/* FAQ */}
        <section id="faq" className="max-w-6xl mx-auto px-5 pb-20" aria-labelledby="faq-titulo">
          <h2 id="faq-titulo" className="text-[36px] sm:text-[48px] font-extrabold">Perguntas diretas, respostas diretas</h2>
          <div className="dw-faq mt-8 max-w-3xl">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="max-w-6xl mx-auto px-5 pb-24">
          <div className="bg-[#3046e0] text-white rounded-[28px] px-7 py-14 sm:px-14 sm:py-16 flex flex-wrap items-center justify-between gap-8">
            <div>
              <h2 className="text-[34px] sm:text-[48px] font-extrabold max-w-[18ch]">
                Mande o próximo documento para o lugar certo.
              </h2>
              <p className="mt-3 text-[#dbe1ff] max-w-[52ch]">
                {TRIAL_DAYS} dias grátis, sem cartão. Crie a conta, ligue o WhatsApp e veja a documentação se organizar.
              </p>
            </div>
            <button type="button" onClick={onStart} className="dw-btn bg-white text-[#1c2230] hover:bg-[#e9ebe4] text-[17px] min-h-[3.4rem] px-7">
              Testar grátis
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d9dcd3]">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-wrap gap-x-6 gap-y-3 text-[14px] text-[#4a5263]">
          <span>DocWallet © 2026</span>
          <a href="/modelos" className="hover:text-[#1c2230]">Modelos de contrato</a>
          <a href="/casos-de-uso" className="hover:text-[#1c2230]">Casos de uso</a>
          <a href="/planos" className="hover:text-[#1c2230]">Planos</a>
          <a href="/validar-documento" className="hover:text-[#1c2230]">Validar documento</a>
          <a href="/verificar-certificado" className="hover:text-[#1c2230]">Verificar certificado</a>
          <a href="/empresas" className="hover:text-[#1c2230]">Empresas</a>
          <a href="/privacy" className="hover:text-[#1c2230]">Privacidade</a>
          <a href="/terms" className="hover:text-[#1c2230]">Termos</a>
          <a href="/delete-account" className="hover:text-[#1c2230]">Excluir conta</a>
        </div>
        <div className="max-w-6xl mx-auto px-5 pb-10 text-[13px] text-[#4a5263]">
          <p>
            DocWallet faz parte da Alternative Ventures. Produtos irmãos:{' '}
            <a href="https://nexjudsolucoes.com.br" target="_blank" rel="noreferrer" className="underline underline-offset-4">NexJud</a>{' · '}
            <a href="https://sindcopilot.com" target="_blank" rel="noreferrer" className="underline underline-offset-4">SindCopilot</a>{' · '}
            <a href="https://smartbots.club" target="_blank" rel="noreferrer" className="underline underline-offset-4">SmartBots</a>{' · '}
            <a href="https://trymodo.com.br" target="_blank" rel="noreferrer" className="underline underline-offset-4">Modo</a>
            {' '}e MyDataMed, para clínicas e profissionais de saúde.
          </p>
        </div>
      </footer>

      {/* CTA fixo no mobile: conversão sem caçar botão; some no desktop */}
      <div className="dw-sticky-cta sm:hidden">
        <button type="button" onClick={onStart} className="dw-btn dw-btn-primary flex-1">
          Testar grátis por {TRIAL_DAYS} dias
        </button>
        <button type="button" onClick={onLogin} className="dw-btn border-2 border-[#1c2230] bg-white px-4">
          Entrar
        </button>
      </div>
    </div>
  );
}
