import { useState, type ReactNode } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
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

const fmtLimit = (value: number | null, zero = 'Não incluso') => {
  if (value == null) return 'Sem franquia';
  if (value === 0) return zero;
  return value.toLocaleString('pt-BR');
};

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

function ChatDemo() {
  return (
    <figure className="dw-chat" aria-label="Exemplo de conversa com o DocWallet no WhatsApp">
      <div className="dw-chat-head">
        <span className="w-9 h-9 rounded-full bg-[#3046e0] text-white grid place-items-center font-bold" aria-hidden="true">D</span>
        <div className="leading-tight">
          <p className="font-bold text-[15px]">DocWallet</p>
          <p className="text-[12px] text-[#4a5263]">no seu WhatsApp</p>
        </div>
      </div>
      <div className="dw-seq flex flex-col gap-3">
        <div className="dw-bubble dw-bubble-me">
          <div className="dw-receipt-photo mb-2" aria-hidden="true">
            <i style={{ width: '60%' }} /><i style={{ width: '85%' }} /><i style={{ width: '40%' }} /><i style={{ width: '75%' }} />
            <i style={{ width: '50%', background: '#1c2230' }} />
          </div>
          posto, viagem de Curitiba
          <span className="dw-time">14:01</span>
        </div>
        <div className="dw-bubble dw-bubble-bot">
          Recebi. Combustível, R$ 186,40, dia 12/12. Coloquei na viagem Curitiba e mandei para o Marcos aprovar.
          <span className="dw-time">14:01</span>
        </div>
        <div className="dw-expense">
          <p className="text-[13px] text-[#4a5263]">Despesa 0412, viagem Curitiba</p>
          <p className="font-bold mt-0.5">Combustível</p>
          <p className="dw-display text-[28px] font-extrabold mt-1"><span className="dw-marker">R$ 186,40</span></p>
          <p className="text-[13px] text-[#4a5263] mt-1">Marcos aprovou às 14:02</p>
          <span className="dw-stamp" aria-label="Aprovado">APROVADO</span>
        </div>
        <div className="dw-bubble dw-bubble-bot">
          Aprovado. Já está no relatório de reembolso de dezembro.
          <span className="dw-time">14:02</span>
        </div>
      </div>
    </figure>
  );
}

const LEDGER = [
  {
    in: 'A foto de um comprovante',
    out: 'Vira despesa com valor, data e categoria. Vai para o gestor aprovar e entra no relatório de reembolso. Recibo repetido é marcado antes de ser pago duas vezes.',
  },
  {
    in: 'Um contrato para assinar',
    out: 'Sai por link para cada pessoa assinar no celular, com lembrete automático. O PDF assinado chega no WhatsApp de quem assinou e fica guardado na sua conta. Com certificado ICP-Brasil quando o documento exige.',
  },
  {
    in: 'RG, certidão, boleto, laudo',
    out: 'Fica guardado e organizado. A IA lê o que importa, separa por pessoa ou cliente e avisa antes de vencer.',
  },
  {
    in: '“Cadê o contrato do João?”',
    out: 'O documento chega na conversa, sem abrir o computador e sem procurar em pasta.',
  },
];

function PriceCell({ plan, cycle, seats }: { plan: PlanInfo; cycle: Cycle; seats: number }) {
  const price = priceFor(plan, cycle, seats);
  if (price == null) return <p className="dw-display text-[30px] font-extrabold">Sob consulta</p>;
  if (price === 0) return <p className="dw-display text-[30px] font-extrabold">R$ 0</p>;
  const perMonth = cycle === 'annual' ? Math.round(price / 12) : price;
  return (
    <div>
      <p className="dw-display text-[30px] font-extrabold">
        {brl(perMonth)}
        <span className="text-[15px] font-semibold text-[#4a5263]"> /mês</span>
      </p>
      {cycle === 'annual' && <p className="text-[13px] text-[#4a5263]">{brl(price)} por ano no Pix</p>}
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

function Pricing({ onStart }: { onStart: () => void }) {
  const [cycle, setCycle] = useState<Cycle>('monthly');
  const [seats, setSeats] = useState(5);

  const rows: { label: string; value: (p: PlanInfo) => ReactNode }[] = [
    {
      label: 'Usuários',
      value: (p) =>
        p.id === 'team' ? (
          <span>
            {seats}
            <span className="block text-[13px] text-[#4a5263]">
              5 incluídos, +{brl(cycle === 'monthly' ? p.extraSeatMonthly! : p.extraSeatAnnual!)} cada{cycle === 'annual' ? ' por ano' : ''}
            </span>
          </span>
        ) : (
          p.seats ?? 'Sob medida'
        ),
    },
    { label: 'Documentos guardados', value: (p) => (p.limits.documents == null ? 'Sem limite' : `Até ${p.limits.documents}`) },
    { label: 'Assinaturas eletrônicas por mês', value: (p) => fmtLimit(limitsFor(p, seats).signatures) },
    { label: 'Assinaturas ICP-Brasil por mês', value: (p) => fmtLimit(limitsFor(p, seats).icp) },
    { label: 'DocWallet no WhatsApp', value: (p) => { const v = limitsFor(p, seats).whatsapp; return v === 0 ? 'Não incluso' : v == null ? 'Número próprio' : `${v.toLocaleString('pt-BR')} mensagens/mês`; } },
    { label: 'Despesas da equipe com aprovação', value: (p) => (p.workspace ? <Check size={20} className="text-[#0e7c57]" aria-label="Incluso" /> : '—') },
    { label: 'IA que lê e avisa vencimentos', value: () => <Check size={20} className="text-[#0e7c57]" aria-label="Incluso" /> },
  ];

  const cta = (p: PlanInfo) =>
    p.id === 'business' ? (
      <a className="dw-btn dw-btn-sm border-2 border-[#1c2230] w-full" href="mailto:corporate@alternativeventures.com.br?subject=DocWallet%20Business">Fale conosco</a>
    ) : p.id === 'free' ? (
      <button type="button" className="dw-btn dw-btn-sm border-2 border-[#1c2230] w-full" onClick={onStart}>Criar conta</button>
    ) : (
      <button type="button" className={`dw-btn dw-btn-sm w-full ${p.id === 'team' ? 'dw-btn-primary' : 'border-2 border-[#1c2230]'}`} onClick={onStart}>
        Testar grátis
      </button>
    );

  return (
    <section id="precos" className="max-w-6xl mx-auto px-5 pt-8 pb-20 sm:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-[40px] sm:text-[56px] font-extrabold">Quanto custa</h2>
          <p className="mt-4 text-[#4a5263] text-lg">
            Toda conta nova começa com {TRIAL_DAYS} dias do plano Equipe, sem cartão. Depois você escolhe o plano, ou fica no Grátis.
          </p>
        </div>
        <div className="dw-toggle" role="group" aria-label="Forma de pagamento">
          <button type="button" aria-pressed={cycle === 'monthly'} onClick={() => setCycle('monthly')}>Mensal</button>
          <button type="button" aria-pressed={cycle === 'annual'} onClick={() => setCycle('annual')}>Anual, 2 meses grátis</button>
        </div>
      </div>

      {/* Tabela no computador */}
      <div className="hidden lg:block mt-12">
        <table className="dw-price-table">
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Recurso</span></th>
              {PLANS.map((p) => (
                <th key={p.id} scope="col" className={`align-top ${p.id === 'team' ? 'dw-col-team' : ''}`}>
                  <p className="dw-display text-[24px] font-extrabold">{p.name}</p>
                  <p className="text-[14px] font-normal text-[#4a5263] mt-1 min-h-[66px]">{p.tagline}</p>
                  <div className="mt-4"><PriceCell plan={p} cycle={cycle} seats={seats} /></div>
                  {p.id === 'team' && <SeatStepper seats={seats} setSeats={setSeats} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {PLANS.map((p) => (
                  <td key={p.id} className={p.id === 'team' ? 'dw-col-team' : ''}>{r.value(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              {PLANS.map((p) => (
                <td key={p.id} className={`pt-6 ${p.id === 'team' ? 'dw-col-team' : ''}`} style={{ borderBottom: p.id === 'team' ? undefined : 0 }}>{cta(p)}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Lista no celular */}
      <div className="lg:hidden mt-10 flex flex-col gap-5">
        {PLANS.map((p) => (
          <article key={p.id} className={`rounded-[22px] p-6 bg-white ${p.id === 'team' ? 'border-2 border-[#3046e0]' : 'border border-[#d9dcd3]'}`}>
            <h3 className="text-[26px] font-extrabold">{p.name}</h3>
            <p className="text-[15px] text-[#4a5263] mt-1">{p.tagline}</p>
            <div className="mt-4"><PriceCell plan={p} cycle={cycle} seats={seats} /></div>
            {p.id === 'team' && <SeatStepper seats={seats} setSeats={setSeats} />}
            <dl className="mt-5 text-[15px]">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 py-2 border-b border-[#ecede7] last:border-0">
                  <dt className="text-[#4a5263]">{r.label}</dt>
                  <dd className="text-right font-semibold">{r.value(p)}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5">{cta(p)}</div>
          </article>
        ))}
      </div>

      <div className="mt-10 grid md:grid-cols-[1fr_2fr] gap-6 border-t-2 border-[#1c2230] pt-6">
        <p className="font-bold text-lg">Acabou a franquia do mês?</p>
        <ul className="grid sm:grid-cols-3 gap-4 text-[15px]">
          {PACKS.map((pack) => (
            <li key={pack.id}>
              <span className="font-bold">{pack.label}</span>
              <br />
              <span className="text-[#4a5263]">{brl(pack.price)}, não vence</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  {
    q: 'Preciso instalar alguma coisa?',
    a: 'Não. Você usa o WhatsApp que já tem e o navegador. Se preferir, também tem o app para Android.',
  },
  {
    q: 'O que acontece depois dos 14 dias?',
    a: 'Você escolhe um plano e paga por Pix. Se não escolher, a conta vira Grátis: tudo o que você guardou continua lá, e o WhatsApp e a área da equipe ficam pausados até você assinar.',
  },
  {
    q: 'A assinatura vale juridicamente?',
    a: 'Sim. A assinatura eletrônica registra quem assinou, data, hora, IP e o código do documento, como preveem a MP 2.200-2/2001 e a Lei 14.063/2020. Quando o documento pede assinatura qualificada, use o certificado digital ICP-Brasil.',
  },
  {
    q: 'Quem assina precisa ter conta no DocWallet?',
    a: 'Não. A pessoa recebe um link por WhatsApp ou e-mail e assina pelo celular.',
  },
  {
    q: 'Meus funcionários pagam alguma coisa?',
    a: 'Não. No plano Equipe, cada pessoa que você convida usa o plano da empresa. Você paga por usuário acima de 5.',
  },
  {
    q: 'O que conta como mensagem de WhatsApp?',
    a: 'Cada mensagem que você manda para o DocWallet e cada resposta dele. Mandar um comprovante e receber a confirmação, por exemplo, são duas mensagens.',
  },
  {
    q: 'Como pago?',
    a: 'Por Pix, mensal ou anual. O anual sai pelo preço de 10 meses. O app mostra quando o plano está perto de vencer.',
  },
];

export function LandingPage({ onStart, onLogin }: Props) {
  return (
    <div className="dw-landing min-h-screen">
      <header className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden md:flex items-center gap-7 text-[15px] font-semibold" aria-label="Principal">
          <a href="#como-funciona" className="hover:text-[#3046e0]">Como funciona</a>
          <a href="#empresas" className="hover:text-[#3046e0]">Para empresas</a>
          <a href="#precos" className="hover:text-[#3046e0]">Preços</a>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onLogin} className="dw-btn px-4 font-semibold">Entrar</button>
          <button type="button" onClick={onStart} className="dw-btn dw-btn-primary hidden sm:inline-flex">Testar grátis</button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-5 pt-8 pb-20 sm:pt-14 sm:pb-28 grid lg:grid-cols-[7fr_5fr] gap-14 items-center">
          <div>
            <h1 className="text-[50px] sm:text-[76px] lg:text-[84px] font-extrabold">
              <span className="block">Manda no WhatsApp.</span>
              <span className="block">O DocWallet resolve.</span>
            </h1>
            <p className="mt-7 text-[19px] sm:text-[21px] text-[#4a5263] max-w-[34ch]">
              Comprovante vira despesa aprovada. Contrato volta assinado. Documento fica guardado e avisa antes de vencer.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button type="button" onClick={onStart} className="dw-btn dw-btn-primary text-[17px] min-h-[3.4rem] px-7">
                Testar grátis por {TRIAL_DAYS} dias
              </button>
              <a href="#precos" className="dw-btn-quiet font-bold">Ver preços</a>
            </div>
            <p className="mt-4 text-[14px] text-[#4a5263]">Sem cartão. Nos {TRIAL_DAYS} dias você usa o plano Equipe completo.</p>
          </div>
          <ChatDemo />
        </section>

        {/* O que acontece */}
        <section id="como-funciona" className="max-w-6xl mx-auto px-5 py-20 sm:py-24">
          <h2 className="text-[40px] sm:text-[56px] font-extrabold max-w-[18ch]">O que acontece com o que você manda</h2>
          <div className="dw-ledger mt-12">
            <div className="hidden md:grid grid-cols-[5fr_7fr] gap-10 py-3 text-[14px] font-semibold text-[#4a5263] border-b border-[#d9dcd3]">
              <span>Você manda</span>
              <span>O DocWallet faz</span>
            </div>
            {LEDGER.map((row) => (
              <div key={row.in} className="dw-ledger-row">
                <p className="dw-ledger-in">{row.in}</p>
                <p className="dw-ledger-out">{row.out}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Empresas */}
        <section id="empresas" className="bg-[#1c2230] text-[#f3f4f0]">
          <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28 grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <h2 className="text-[40px] sm:text-[56px] font-extrabold">Sua equipe manda. Você aprova.</h2>
              <p className="mt-6 text-[18px] text-[#c9ccd4] max-w-[52ch]">
                Vendedor na estrada, técnico em campo, gerente em viagem: cada um manda o comprovante no WhatsApp do DocWallet.
                Você vê tudo num painel, aprova ou recusa, define orçamento por viagem e entrega o relatório pronto para o financeiro.
              </p>
              <p className="mt-4 text-[18px] text-[#c9ccd4] max-w-[52ch]">
                Ninguém precisa instalar nada. Quem você convida usa o plano da empresa.
              </p>
              <button type="button" onClick={onStart} className="dw-btn mt-9 bg-white text-[#1c2230] hover:bg-[#e9ebe4]">
                Testar com a minha equipe
              </button>
            </div>
            <figure className="bg-[#f5f6f2] text-[#1c2230] rounded-[22px] p-6 sm:p-8" aria-label="Exemplo de painel de despesas por viagem">
              <div className="flex items-baseline justify-between gap-4">
                <p className="dw-display text-[26px] font-extrabold">Viagem Curitiba</p>
                <p className="text-[14px] text-[#4a5263]">dezembro</p>
              </div>
              <div className="mt-5">
                <div className="flex justify-between text-[15px]"><span>Gasto</span><span className="font-bold tabular-nums">R$ 1.386,40 de R$ 2.000,00</span></div>
                <div className="mt-2 h-3 rounded-full bg-[#e3e5dd] overflow-hidden" role="img" aria-label="69% do orçamento usado">
                  <div className="h-full bg-[#3046e0]" style={{ width: '69%' }} />
                </div>
              </div>
              <table className="w-full mt-6 text-[15px]">
                <tbody>
                  {[
                    ['Combustível', 'Ana', 'R$ 186,40', 'Aprovado'],
                    ['Hotel, 2 diárias', 'Marcos', 'R$ 640,00', 'Aprovado'],
                    ['Almoço com cliente', 'Ana', 'R$ 212,00', 'Pendente'],
                    ['Pedágio', 'Bruno', 'R$ 38,00', 'Recibo repetido'],
                  ].map(([what, who, value, status]) => (
                    <tr key={what} className="border-t border-[#d9dcd3]">
                      <td className="py-2.5">{what}<span className="block text-[13px] text-[#4a5263]">{who}</span></td>
                      <td className="py-2.5 text-right tabular-nums font-semibold whitespace-nowrap">{value}</td>
                      <td className={`py-2.5 pl-4 text-right text-[13px] font-bold ${status === 'Aprovado' ? 'text-[#0e7c57]' : status === 'Pendente' ? 'text-[#3046e0]' : 'text-[#b3261e]'}`}>{status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </figure>
          </div>
        </section>

        {/* Começar */}
        <section className="max-w-6xl mx-auto px-5 py-20 sm:py-24">
          <h2 className="text-[40px] sm:text-[56px] font-extrabold">Começar leva três minutos</h2>
          <ol className="mt-12 grid md:grid-cols-3 gap-10">
            {[
              ['Crie sua conta', 'Nome, e-mail e senha. Os 14 dias do plano Equipe começam na hora.'],
              ['Ligue seu WhatsApp', 'O app mostra um código. Você manda esse código para o número do DocWallet e pronto.'],
              ['Mande o primeiro documento', 'Uma foto de comprovante, um PDF, um contrato. O resto o DocWallet organiza.'],
            ].map(([title, text], i) => (
              <li key={title} className="border-t-2 border-[#1c2230] pt-5">
                <span className="dw-display text-[44px] font-extrabold text-[#3046e0] leading-none">{i + 1}</span>
                <p className="dw-display text-[24px] font-bold mt-3">{title}</p>
                <p className="mt-2 text-[#4a5263]">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Pricing onStart={onStart} />

        {/* Confiança */}
        <section className="border-t border-[#d9dcd3]">
          <div className="max-w-6xl mx-auto px-5 py-20 grid lg:grid-cols-[5fr_7fr] gap-12">
            <h2 className="text-[36px] sm:text-[48px] font-extrabold">Vale juridicamente e cuida dos seus dados</h2>
            <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-7 text-[16px]">
              <li><p className="font-bold">Assinatura com evidências</p><p className="text-[#4a5263] mt-1">Quem assinou, quando, de onde e o código do documento, registrados no PDF final.</p></li>
              <li><p className="font-bold">ICP-Brasil quando precisar</p><p className="text-[#4a5263] mt-1">Assinatura qualificada com certificado digital, para documentos que exigem.</p></li>
              <li><p className="font-bold">RG e CNH sem texto salvo</p><p className="text-[#4a5263] mt-1">Guardamos o arquivo, não o conteúdo lido do documento de identidade.</p></li>
              <li><p className="font-bold">Você decide quem vê</p><p className="text-[#4a5263] mt-1">Links de compartilhamento com prazo e limite de acessos. Conta e dados excluídos quando você pedir.</p></li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-6xl mx-auto px-5 py-20">
          <h2 className="text-[36px] sm:text-[48px] font-extrabold">Perguntas que sempre aparecem</h2>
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
            <h2 className="text-[34px] sm:text-[48px] font-extrabold max-w-[16ch]">Seu próximo comprovante já pode ir para o lugar certo.</h2>
            <button type="button" onClick={onStart} className="dw-btn bg-white text-[#1c2230] hover:bg-[#e9ebe4] text-[17px] min-h-[3.4rem] px-7">
              Testar grátis por {TRIAL_DAYS} dias
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d9dcd3]">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-wrap gap-x-6 gap-y-3 text-[14px] text-[#4a5263]">
          <span>DocWallet © 2026</span>
          <a href="/modelos" className="hover:text-[#1c2230]">Modelos de contrato</a>
          <a href="/casos-de-uso" className="hover:text-[#1c2230]">Casos de uso</a>
          <a href="/validar-documento" className="hover:text-[#1c2230]">Validar documento</a>
          <a href="/verificar-certificado" className="hover:text-[#1c2230]">Verificar certificado</a>
          <a href="/empresas" className="hover:text-[#1c2230]">Empresas</a>
          <a href="/privacy" className="hover:text-[#1c2230]">Privacidade</a>
          <a href="/terms" className="hover:text-[#1c2230]">Termos</a>
          <a href="/delete-account" className="hover:text-[#1c2230]">Excluir conta</a>
        </div>
      </footer>
    </div>
  );
}
