# UI de contratos por modelo (frente C, 11/12/2026)

Arquivos novos:

- `src/lib/contractCatalog.ts` — cliente do catálogo versionado do backend
  (`GET /api/contracts/catalog`, `POST /api/contracts/preview`,
  `POST /api/contracts/generate`), com erro por campo.
- `src/components/ContractGeneratorPage.tsx` — perfil → modelo → formulário
  dinâmico (campos vêm do backend) → prévia → gerar/guardar → enviar para
  assinatura eletrônica (`createSignatureRequest`, existente) ou ICP-Brasil
  (`prepareIcpSessions`, existente). Cross-sell discreto uma vez, na tela de
  sucesso (advogado→NexJud, clínica→MyDataMed, síndico→SindCopilot,
  empresa/autônomo→Modo/SmartBots). Copy honesta: minuta para revisão, sem
  promessa de validade.

## O que já existia (reaproveitado)

- `/modelos` (`ContractTemplatesPage` + `lib/contractTemplates.ts`): biblioteca
  pública estática, sem geração — continua como vitrine; esta página é o fluxo
  de gerar de verdade.
- Assinaturas: `lib/signatures.ts` e `lib/icpSignature.ts` — nenhum fluxo novo
  de assinatura foi criado.

## Fiação (FEITA na rodada 2, nesta branch — atrás de flag OFF)

Em `src/App.tsx`, junto à rota `/modelos`:

```tsx
import { ContractGeneratorPage } from './components/ContractGeneratorPage';
// … junto à rota /modelos, em src/App.tsx:
if (window.location.pathname === '/contratos/criar') {
  const contractsEnabled =
    import.meta.env.VITE_DOCWALLET_CONTRACT_TEMPLATES_ENABLED === 'true';
  if (!contractsEnabled) return /* página honesta "em breve" */;
  return <ContractGeneratorPage />;
}
```

Flag OFF por padrão: sem `VITE_DOCWALLET_CONTRACT_TEMPLATES_ENABLED=true`
no build (e a flag irmã no backend), nenhum modelo é exibido. As
cláusulas são **minutas ainda NÃO aprovadas** pelo Henrique — só ligar
depois dessa revisão.

E, opcionalmente, apontar o botão "Usar no DocWallet" de
`ContractTemplatesPage` para `/contratos/criar`.

> Rodada 2: fiação aplicada em `src/App.tsx`. Conflitos prováveis no
> merge: PR #31 (site) não toca `App.tsx`; PR #4 (App Shell V2) pode
> reestruturar rotas — se ela mergear antes, reaplicar este bloco de
> rota no novo shell. Ordem sugerida: #31 → esta (#32) → #4 com rebase,
> ou #4 primeiro e rebase desta mantendo a rota + flag.

## Dependência do backend

Precisa do PR irmão no `docwallet-backend` (catálogo + rotas + fiação em
`app.py`) mergeado e deployado. Sem ele, a página mostra erro honesto ao
carregar os modelos — não há catálogo falso embutido no front.

## Verificação

Rodada 2: build local completo não rodado (sem `npm install` no clone);
validação pelo CI/deploy preview desta PR (o `npm run build` do repo é
só `vite build`, sem `tsc`). Conferir a página logado, com as flags
ligadas em ambiente de teste, antes de qualquer merge/deploy.
