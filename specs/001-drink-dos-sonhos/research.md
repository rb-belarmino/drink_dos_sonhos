# Technical Research: Site Drink dos Sonhos & Rastreamento de Comissão (5%)

**Feature**: `001-drink-dos-sonhos` | **Date**: 2026-12-06

## Decisions & Rationale

### 1. Framework Full-Stack: Next.js (App Router) + TypeScript + Tailwind CSS
- **Decision**: Utilizar **Next.js (App Router)** com **TypeScript** e **Tailwind CSS** em um único projeto.
- **Rationale**: Atende simultaneamente à Landing Page pública (otimizada para SEO e mobile-first), às rotas de API (`/api/leads`, `/api/admin/*`) e ao painel administrativo (`/admin`) com proteção server-side via cookies HTTP-only. Facilita deploy gratuito na Vercel.
- **Alternatives considered**:
  - *Site estático (Vite/HTML) + Webhook/Google Sheets*: Rejeitado porque não oferece painel `/admin` autenticado com cálculo automático de 5%, sinalização de duplicados e exportação CSV controlada.
  - *Backend separado (Express/Fastify) + Frontend React*: Rejeitado por adicionar complexidade operacional desnecessária para a escala atual.

### 2. Banco de Dados & ORM: Prisma ORM 8 + `@prisma/orm-sqlite` (dev) / `@prisma/orm-postgres` (prod)
- **Decision**: Utilizar **Prisma ORM 8** (`prisma@8.0.0-rc.40` + `@prisma/orm-sqlite@8.0.0-rc.28`) com driver nativo `node:sqlite` (`./prisma/dev.db`) para desenvolvimento local, usando contrato declarativo em `src/prisma/contract.prisma` e configuração em `prisma.config.ts`.
- **Rationale**: Prisma 8 elimina o motor Rust legado e roda 100% em TypeScript com driver SQLite nativo do Node.js 24 (`node:sqlite`), emitindo artefatos tipados (`contract.json` + `contract.d.ts`) via `prisma contract emit` e permitindo troca direta para `@prisma/orm-postgres` em produção.
- **Alternatives considered**:
  - *JSON em disco*: Rejeitado por risco de corrupção em escritas concorrentes e ausência de consultas indexadas para detecção de duplicidade.

### 3. Precisão Financeira da Comissão (5%)
- **Decision**: Armazenar todos os valores monetários em **centavos inteiros (`Int`)** no banco de dados (ex.: `R$ 849,00` = `84900`) e calcular a comissão via função pura `calculateCommissionCents(closedValueCents)` usando `Math.round(closedValueCents * 0.05)`.
- **Rationale**: Elimina erros de ponto flutuante do JavaScript (ex.: `0.1 + 0.2`) e garante precisão exata para `SC-003` (`84900 * 0.05 = 4245` centavos = `R$ 42,45`).
- **Alternatives considered**:
  - *Float/Number em reais*: Rejeitado por imprecisão decimal em somatórios e multiplicações.

### 4. Autenticação do Painel `/admin`
- **Decision**: Sessão baseada em cookie `HttpOnly`, `SameSite=Lax`, assinado com **HMAC-SHA256** (`crypto` nativo do Node.js) validando contra `ADMIN_PASSWORD` e `ADMIN_SESSION_SECRET` definidos no `.env`.
- **Rationale**: Simples, seguro para administrador único, sem dependência de provedores externos ou tabela de usuários, e compatível com Route Handlers e Server Components do Next.js.
- **Alternatives considered**:
  - *Basic Auth do navegador*: Rejeitado por pior UX em mobile e impossibilidade de logout limpo.

### 5. Proteção Anti-Spam & Validação de Entrada
- **Decision**: Validação com **Zod** no cliente e servidor (bloqueando datas anteriores à data atual no fuso de Brasília/RJ), campo **honeypot** invisível (`companyWebsite`) e **rate limiter em memória** por IP (máx. 5 envios a cada 10 minutos no `POST /api/leads`).
- **Rationale**: Atende `FR-012` e `FR-013` sem CAPTCHA visual que prejudicaria a taxa de conversão vinda do Instagram.

### 6. Notificação Opcional & Mensagem Limpa no WhatsApp
- **Decision**: Após persistir o lead no banco, disparar `notifyPartner(lead)` em modo não-bloqueante (`try/catch` com timeout curto) caso `PARTNER_WEBHOOK_URL` esteja configurada; em seguida retornar as URLs `wa.me/5521994701146` (principal) e `wa.me/5521982355349` (secundária) com texto natural sem código de protocolo nem menção a comissão.
- **Rationale**: Garante `FR-004`, `FR-005`, `FR-006` e `FR-011`. Na UI, além do redirecionamento automático para o número principal, a tela pós-envio exibe botões explícitos para ambos os números como fallback contra bloqueadores de pop-up em navegadores mobile.

### 7. Testes Automatizados
- **Decision**: **Vitest** para testes unitários das regras de negócio (validação Zod, cálculo de comissão de 5%, construtor de URL WhatsApp, detecção de duplicidade e rate limiter).
- **Rationale**: Execução rápida, suporte nativo a TypeScript e zero conflito com Next.js App Router.
