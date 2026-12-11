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

## Fiação (edição mínima em arquivo compartilhado — aplicar no merge)

Em `src/App.tsx`, junto à rota `/modelos`:

```tsx
import { ContractGeneratorPage } from './components/ContractGeneratorPage';
// …
if (window.location.pathname === '/contratos/criar') {
  return <ContractGeneratorPage />;
}
```

E, opcionalmente, apontar o botão "Usar no DocWallet" de
`ContractTemplatesPage` para `/contratos/criar`.

> Este PR draft traz só arquivos novos. A fiação acima é a única edição em
> arquivo compartilhado e ficou documentada aqui para ser aplicada com
> auditoria no merge, sem colidir com as frentes A/B (App Shell V2 é a PR #4).

## Dependência do backend

Precisa do PR irmão no `docwallet-backend` (catálogo + rotas + fiação em
`app.py`) mergeado e deployado. Sem ele, a página mostra erro honesto ao
carregar os modelos — não há catálogo falso embutido no front.

## Verificação

Build/typecheck do repo não rodados nesta frente (ver descrição do PR):
rodar `npm run build` e conferir a página logado antes do merge. Imports e
ícones foram conferidos contra os módulos existentes (`apiBase`,
`backendSession`, `signatures`, `icpSignature`, `lucide-react`).
