---
description: "Task list for Site Drink dos Sonhos & Rastreamento de Comissão (5%)"
---

# Tasks: Site Drink dos Sonhos & Rastreamento de Comissão (5%)

**Input**: Design documents from `/specs/001-drink-dos-sonhos/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/api.md`, `quickstart.md`

**Tests**: Testes unitários incluídos conforme `constitution.md` (Princípio V) e `plan.md` para regras críticas (validação, comissão de 5%, WhatsApp URL, rate limit e duplicidade).

**Organization**: Tarefas organizadas por história de usuário (`US1`, `US2`, `US3`) para permitir implementação e validação incrementais.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: História de usuário correspondente (`US1`, `US2`, `US3`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto Next.js, dependências, variáveis de ambiente e configuração de testes.

- [X] T001 Scaffold Next.js (App Router, TypeScript, Tailwind CSS) project files directly in repository root (`package.json`, `tsconfig.json`, `next.config.ts`) preserving `.specify/` and `specs/`
- [X] T002 Install runtime and dev dependencies (`prisma@8.0.0-rc.40`, `@prisma/orm-sqlite@8.0.0-rc.28`, `@prisma/orm-*`, `dotenv`, `zod`, `lucide-react`, `vitest`) in `package.json`
- [X] T003 [P] Create environment template `.env.example` and local `.env` with `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and optional `PARTNER_WEBHOOK_URL`
- [X] T004 [P] Configure Vitest in `vitest.config.ts` and Tailwind dark neon theme tokens (`#0A0A0D`, `#FF2E93`, `#F5B731`, `#84CC16`, `#FB923C`) in `src/app/globals.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Banco de dados, autenticação `/admin` e utilitários compartilhados que bloqueiam as histórias de usuário.

**⚠️ CRITICAL**: Nenhuma User Story deve iniciar antes da conclusão desta fase.

- [X] T005 Create Prisma 8 config (`prisma.config.ts`) and data contract defining `Lead` model with `Lead.id`, `Lead.name`, `Lead.whatsapp`, `Lead.eventType`, `Lead.eventDate`, `Lead.location`, `Lead.guestCount`, `Lead.packageType`, `Lead.notes`, `Lead.targetPhone`, `Lead.source`, `Lead.status`, `Lead.estimatedValueCents`, `Lead.closedValueCents`, `Lead.commissionRate`, `Lead.commissionCents`, `Lead.commissionStatus`, `Lead.internalNotes`, `Lead.createdAt`, `Lead.updatedAt`, and indexes per `data-model.md` in `src/prisma/contract.prisma`
- [X] T006 Emit Prisma 8 contract (`npx prisma contract emit`), initialize signed SQLite database (`npx prisma db init --yes`), and configure `@prisma/orm-sqlite` client in `src/prisma/db.ts`
- [X] T007 [P] Implement HMAC-SHA256 cookie session sign/verify helpers for `/admin` in `src/lib/auth.ts`
- [X] T008 [P] Implement global root layout, metadata SEO, and dark theme base in `src/app/layout.tsx`

**Checkpoint**: Fundação pronta — User Stories 1, 2 e 3 podem iniciar.

---

## Phase 3: User Story 1 - Solicitar Orçamento com Registro Prévio antes do WhatsApp (Priority: P1) 🎯 MVP

**Goal**: Garantir que todo cliente preencha o orçamento, tenha o lead salvo no banco antes do redirect, e siga para o WhatsApp `(21) 99470-1146` (padrão) ou `(21) 98235-5349` (secundário) com mensagem natural sem código nem menção à comissão.

**Independent Test**: Submeter o formulário com dados válidos, confirmar retorno `201` de `POST /api/leads`, registro salvo no SQLite com status `NOVO`, e URLs `wa.me` geradas sem código de protocolo ou menção à comissão.

### Tests for User Story 1

- [X] T009 [P] [US1] Write unit tests for `createLeadSchema` (past date rejection, phone normalization, honeypot, `Lead.name`, `Lead.whatsapp`, `Lead.eventType`, `Lead.eventDate`, `Lead.location`, `Lead.guestCount`, `Lead.packageType`, `Lead.notes` per `data-model.md`) in `tests/unit/validation.test.ts`
- [X] T010 [P] [US1] Write unit tests for clean `wa.me` URL generation (no protocol code, no commission mention) in `tests/unit/whatsapp.test.ts`
- [X] T011 [P] [US1] Write unit tests for IP sliding-window rate limiter in `tests/unit/rate-limit.test.ts`

### Implementation for User Story 1

- [X] T012 [P] [US1] Implement Zod validation schema `createLeadSchema` enforcing `data-model.md` constraints for `Lead.name`, `Lead.whatsapp`, `Lead.eventType`, `Lead.eventDate`, `Lead.location`, `Lead.guestCount`, `Lead.packageType`, `Lead.notes`, and honeypot `companyWebsite` in `src/lib/validation.ts`
- [X] T013 [P] [US1] Implement WhatsApp URL builder `buildWhatsAppUrls` for `5521994701146` (primary) and `5521982355349` (secondary) in `src/lib/whatsapp.ts`
- [X] T014 [P] [US1] Implement in-memory IP rate limiter in `src/lib/rate-limit.ts` and non-blocking optional webhook notifier `notifyPartner` in `src/lib/notify.ts`
- [X] T015 [US1] Implement `POST /api/leads` route handler per `contracts/api.md` setting `Lead.targetPhone`, `Lead.source`, `Lead.status`, `Lead.estimatedValueCents`, `Lead.commissionRate`, `Lead.commissionCents`, and `Lead.commissionStatus` per `data-model.md` in `src/app/api/leads/route.ts`
- [X] T016 [US1] Implement quote form and post-submit WhatsApp confirmation view (with primary/secondary buttons, loading state, LGPD notice, and honeypot) in `src/components/landing/QuoteFormSection.tsx`

**Checkpoint**: User Story 1 funcional e testável de forma independente como MVP.

---

## Phase 4: User Story 2 - Explorar Serviços, Cardápio e Identidade Visual Drink dos Sonhos (Priority: P2)

**Goal**: Entregar a vitrine pública fiel ao Instagram `@drink_dos_sonhos010` (Fernanda e Zé Luis), com cardápio, serviços de equipe, pacotes (`R$ 849,00` Apenas Drinks vs. negociação com garçom) e imagens provisórias substituíveis.

**Independent Test**: Carregar `http://localhost:3000` em mobile e desktop, validar identidade visual, preços (`R$ 849,00`), ausência de menção à comissão de 5%, e pré-seleção de pacote ao clicar em "Escolher este pacote" rolando até `QuoteFormSection`.

### Implementation for User Story 2

- [X] T017 [P] [US2] Create semantic placeholder SVG assets (`logo-drink-dos-sonhos.svg`, `hero-drinks.svg`, `equipe-evento.svg`, `galeria-1.svg` to `galeria-4.svg`) in `public/images/`
- [X] T018 [P] [US2] Implement `HeroSection` highlighting Drink dos Sonhos, Fernanda & Zé Luis, and `@drink_dos_sonhos010` in `src/components/landing/HeroSection.tsx`
- [X] T019 [P] [US2] Implement `DrinksMenuSection` (Caipivodka, Caipirinha, Coquetel de Frutas, Drinks Personalizados) and `TeamServicesSection` (Garçons, Copeiros, Fritadeira) in `src/components/landing/DrinksMenuSection.tsx` and `src/components/landing/TeamServicesSection.tsx`
- [X] T020 [P] [US2] Implement `PricingSection` displaying `R$ 849,00` for `APENAS_DRINKS` and WhatsApp negotiation for `DRINKS_E_EQUIPE`, `GallerySection`, and `Footer` in `src/components/landing/PricingSection.tsx`, `src/components/landing/GallerySection.tsx`, and `src/components/landing/Footer.tsx`
- [X] T021 [US2] Assemble complete landing page wiring package selection state to `QuoteFormSection` in `src/app/page.tsx`

**Checkpoint**: Vitrine completa integrada ao fluxo de captação da User Story 1.

---

## Phase 5: User Story 3 - Painel Privado de Leads e Comissões de 5% (Priority: P3)

**Goal**: Permitir que o administrador acesse `/admin` autenticado, visualize todos os leads com sinalização de possíveis duplicados, atualize status/valor fechado com cálculo exato de 5% e exporte CSV.

**Independent Test**: Autenticar em `/admin/login`, visualizar resumo e tabela de leads, fechar um lead com `R$ 849,00` (comissão `R$ 42,45`) e outro com `R$ 1.200,00` (comissão `R$ 60,00`), e baixar o CSV via `GET /api/admin/leads/export`.

### Tests for User Story 3

- [X] T022 [P] [US3] Write unit tests for `calculateCommissionCents` (5% financial rounding, `84900` -> `4245`, and status reversion `FECHADO` -> `CANCELADO` zeroing `commissionCents`) and BRL formatting in `tests/unit/commission.test.ts`
- [X] T023 [P] [US3] Write unit tests for duplicate detection (`whatsapp` + `eventDate` matching) in `tests/unit/duplicates.test.ts`

### Implementation for User Story 3

- [X] T024 [P] [US3] Implement `calculateCommissionCents` and `formatBrlFromCents` in `src/lib/commission.ts`, and `markPossibleDuplicates` in `src/lib/duplicates.ts`
- [X] T025 [P] [US3] Implement `updateLeadSchema` enforcing `data-model.md` constraints for `Lead.status`, `Lead.closedValueCents`, `Lead.commissionStatus`, and `Lead.internalNotes` in `src/lib/validation.ts`
- [X] T026 [P] [US3] Implement `POST /api/admin/login` and `POST /api/admin/logout` route handlers in `src/app/api/admin/login/route.ts` and `src/app/api/admin/logout/route.ts`
- [X] T027 [US3] Implement protected `GET /api/admin/leads` (with summary & duplicate flags) and `PATCH /api/admin/leads/[id]` (recalculating `Lead.commissionCents` per `data-model.md`) in `src/app/api/admin/leads/route.ts` and `src/app/api/admin/leads/[id]/route.ts`
- [X] T028 [US3] Implement protected CSV export `GET /api/admin/leads/export` with UTF-8 BOM in `src/app/api/admin/leads/export/route.ts`
- [X] T029 [P] [US3] Implement `LoginForm` and `/admin/login` page in `src/components/admin/LoginForm.tsx` and `src/app/admin/login/page.tsx`
- [X] T030 [US3] Implement `AdminDashboard` (summary cards, filters, duplicate badge, edit modal, CSV export) and protected `/admin` page in `src/components/admin/AdminDashboard.tsx` and `src/app/admin/page.tsx`

**Checkpoint**: Todas as User Stories (US1, US2, US3) implementadas e testáveis de forma independente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação final de tipos, testes, build de produção e validação ponta a ponta do `quickstart.md`.

- [X] T031 Run full unit test suite (`npm test`), TypeScript check (`npx tsc --noEmit`), and production build (`npm run build`)
- [X] T032 Validate end-to-end scenarios (landing page, `POST /api/leads` -> `wa.me`, `/admin` login, 5% calculation, and CSV export) per `specs/001-drink-dos-sonhos/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — inicia imediatamente.
- **Foundational (Phase 2)**: Depende da Phase 1 — **BLOQUEIA** US1, US2 e US3.
- **User Story 1 (Phase 3 - MVP)**: Depende da Phase 2.
- **User Story 2 (Phase 4)**: Depende da Phase 2 e integra com `QuoteFormSection` (T016) na montagem final (`T021`).
- **User Story 3 (Phase 5)**: Depende da Phase 2; pode rodar em paralelo com US1/US2 após `Lead` existir no Prisma.
- **Polish (Phase 6)**: Depende da conclusão de todas as histórias.

### Parallel Opportunities

- **Phase 1**: `T003` e `T004` em paralelo após `T002`.
- **Phase 2**: `T007` e `T008` em paralelo após `T005`.
- **Phase 3 (US1)**: `T009`, `T010`, `T011` (testes) e `T012`, `T013`, `T014` (libs) em paralelo antes de `T015` e `T016`.
- **Phase 4 (US2)**: `T017`, `T018`, `T019`, `T020` em paralelo antes de `T021`.
- **Phase 5 (US3)**: `T022`, `T023`, `T024`, `T025`, `T026`, `T029` em paralelo antes de `T027`, `T028` e `T030`.

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Completar Phase 1 (Setup) + Phase 2 (Foundational).
2. Completar Phase 3 (`US1`) e validar `POST /api/leads` + redirect WhatsApp.

### Incremental Delivery
1. Entregar `US1` (captura garantida antes do WhatsApp).
2. Entregar `US2` (vitrine visual Drink dos Sonhos + integração de pacotes).
3. Entregar `US3` (painel `/admin` de leads e comissão de 5%).
4. Finalizar com Phase 6 (testes, build e validação `quickstart.md`).
