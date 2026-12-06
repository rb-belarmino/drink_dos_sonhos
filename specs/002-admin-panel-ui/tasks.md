---

description: "Lista de tarefas para estilização, usabilidade e completude do painel administrativo (002-admin-panel-ui)"
---

# Tasks: Estilização, Usabilidade e Completude do Painel Administrativo

**Input**: Design documents from `/specs/002-admin-panel-ui/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/admin-api.md`, `quickstart.md`

**Tests**: Testes unitários incluídos para as regras de negócio de filtragem, ordenação, paginação e reversão de comissão, conforme Princípio V da Constituição.

**Organization**: Tarefas agrupadas por User Story para permitir implementação e validação independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos distintos, sem dependências pendentes)
- **[Story]**: User Story correspondente (`[US1]`, `[US2]`, `[US3]`)
- Todos os caminhos de arquivo são relativos à raiz do repositório

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparar utilitários compartilhados e tipos de consulta antes das alterações de API e UI

- [X] T001 Revisar e alinhar tipos de filtro, ordenação e paginação (`LeadQueryState.commissionStatus`, `LeadQueryState.sort`, `LeadQueryState.page` conforme `data-model.md`) em `src/lib/lead-filters.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Regras puras de negócio e contratos de API compartilhados entre as User Stories

**⚠️ CRITICAL**: Concluir antes de iniciar as camadas de UI das User Stories

- [X] T002 [P] Implementar filtro por `LeadQueryState.commissionStatus`, ordenação (`created_desc` / `event_asc`) e paginação (`pageSize = 20`) em `src/lib/lead-filters.ts`
- [X] T003 [P] Garantir em `PATCH /api/admin/leads/[id]` a validação de `Lead.closedValueCents` (> 0 quando `Lead.status = "FECHADO"`) e que, ao sair de `Lead.status = "FECHADO"`, os campos `Lead.commissionCents` sejam zerados (`0`) e `Lead.commissionStatus` volte para `"PENDENTE"` (conforme `data-model.md`) em `src/app/api/admin/leads/[id]/route.ts`
- [X] T004 Atualizar `GET /api/admin/leads` para aplicar `commissionStatus`, `sort` e paginação (`page`, `pageSize=20`), retornando `pagination` conforme `contracts/admin-api.md` em `src/app/api/admin/leads/route.ts`
- [X] T005 [P] Atualizar `GET /api/admin/leads/export` para respeitar `commissionStatus` e `sort` sem paginação conforme `contracts/admin-api.md` em `src/app/api/admin/leads/export/route.ts`
- [X] T006 [P] Adicionar testes unitários para filtro de `commissionStatus`, ordenação, paginação e regra de reversão de comissão em `tests/unit/lead-filters.test.ts` e `tests/unit/commission.test.ts`

**Checkpoint**: Regras puras e contratos da API administrativa prontos e testados.

---

## Phase 3: User Story 1 - Experiência Visual da Marca e Responsividade Mobile/Desktop (Priority: P1) 🎯 MVP

**Goal**: Garantir estética alinhada à marca Drink dos Sonhos no `/admin/login` e `/admin`, com alternador de senha no login e visualização em cartões no mobile (sem scroll horizontal) e tabela no desktop.

**Independent Test**: Abrir `/admin/login` e `/admin` em `375px` e `1280px`; verificar logo da marca, alternância de visibilidade da senha e cartões legíveis no mobile sem rolagem horizontal.

### Implementation for User Story 1

- [X] T007 [P] [US1] Estilizar a tela de login com o logo `/images/logo-drink-dos-sonhos.svg`, paleta da marca e botão de mostrar/ocultar senha em `src/components/admin/LoginForm.tsx`
- [X] T008 [US1] Atualizar o cabeçalho do painel com o logo `/images/logo-drink-dos-sonhos.svg`, refinamento visual dos 4 cards de resumo e layout híbrido responsivo (cartões mobile `md:hidden` e tabela desktop `hidden md:block`) em `src/components/admin/AdminDashboard.tsx`

**Checkpoint**: Login e painel `/admin` estilizados e 100% responsivos em mobile e desktop.

---

## Phase 4: User Story 2 - Gestão Completa de Leads, Filtros e Prestação de Contas (Priority: P2)

**Goal**: Permitir filtro por status da comissão (`Pendente`/`Pago`), botão de limpar filtros em 1 clique, atalho de 1 clique para marcar comissão como Paga/Pendente em leads `Fechado`, e feedback visual claro após ações.

**Independent Test**: Filtrar por `Fechado` + `Pendente`, alternar pagamento com 1 clique na lista, editar lead no modal e limpar todos os filtros em 1 clique.

### Implementation for User Story 2

- [X] T009 [US2] Adicionar seletor de filtro por `LeadQueryState.commissionStatus` (`Todos`, `Pendente`, `Pago`) e botão "Limpar filtros" quando houver filtros ativos em `src/components/admin/AdminDashboard.tsx`
- [X] T010 [US2] Implementar atalho de 1 clique ("Marcar Pago" / "Marcar Pendente") nos cartões mobile e linhas desktop para leads com `Lead.status = "FECHADO"` em `src/components/admin/AdminDashboard.tsx`
- [X] T011 [US2] Adicionar banner/toast de feedback visual após salvar edição, alternar comissão ou excluir lead em `src/components/admin/AdminDashboard.tsx`

**Checkpoint**: Fluxo completo de gestão, filtros e prestação de contas em 1 clique funcional.

---

## Phase 5: User Story 3 - Acessibilidade, Estados de Interface e Desempenho com Crescimento da Base (Priority: P3)

**Goal**: Oferecer estado vazio com atalho para limpar filtros, seletor de ordenação (`Mais recentes` / `Data do evento`) e paginação de 20 itens por página.

**Independent Test**: Alternar ordenação entre `Mais recentes` e `Data do evento`, verificar estado vazio com botão de limpar filtros e navegar entre páginas quando houver mais de 20 registros.

### Implementation for User Story 3

- [X] T012 [US3] Adicionar seletor de ordenação (`LeadQueryState.sort`: "Mais recentes" / "Data do evento") na barra de filtros em `src/components/admin/AdminDashboard.tsx`
- [X] T013 [US3] Implementar controles de paginação (Anterior / Próxima, página atual e total de páginas com 20 itens por página) e estado vazio com botão "Limpar filtros" em `src/components/admin/AdminDashboard.tsx`

**Checkpoint**: Todas as User Stories (P1, P2, P3) implementadas e independentemente testáveis.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação final de qualidade, tipagem, build e validação do `quickstart.md`

- [X] T014 Executar `npm test`, `npx tsc --noEmit` e `npm run build` validando todos os cenários descritos em `specs/002-admin-panel-ui/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Sem dependências — inicia imediatamente (`T001`).
- **Phase 2 (Foundational)**: Depende da Phase 1 — bloqueia as User Stories (`T002`–`T006`).
- **Phase 3 (US1 - P1 MVP)**: Depende da Phase 2 (`T007`, `T008`).
- **Phase 4 (US2 - P2)**: Depende da Phase 2 e integra sobre o layout de `AdminDashboard.tsx` (`T009`–`T011`).
- **Phase 5 (US3 - P3)**: Depende da Phase 2 e estende `AdminDashboard.tsx` (`T012`, `T013`).
- **Phase 6 (Polish)**: Depende da conclusão de todas as fases anteriores (`T014`).

### Parallel Opportunities

- Na **Phase 2**, `T002`, `T003`, `T005` e `T006` atuam em arquivos distintos e podem rodar em paralelo (`T004` depende de `T002`).
- Na **Phase 3**, `T007` (`LoginForm.tsx`) e `T008` (`AdminDashboard.tsx`) podem ser executadas em paralelo.

---

## Parallel Example: Foundational Phase

```bash
# Executar em paralelo:
Task: "T002 [P] Implementar filtro por commissionStatus, sort e paginação em src/lib/lead-filters.ts"
Task: "T003 [P] Reset de commissionCents e commissionStatus ao sair de FECHADO em src/app/api/admin/leads/[id]/route.ts"
Task: "T005 [P] Atualizar export CSV em src/app/api/admin/leads/export/route.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir Phase 1 + Phase 2 (`T001`–`T006`).
2. Concluir Phase 3 (`T007`, `T008`).
3. Validar `/admin/login` e `/admin` em mobile (`375px`) e desktop (`1280px`).

### Incremental Delivery

1. Entregar US1 (estilização e responsividade mobile/desktop).
2. Entregar US2 (filtro de comissão, atalho de 1 clique e feedback visual).
3. Entregar US3 (ordenação e paginação de 20 itens).
4. Rodar `T014` (`npm test`, `tsc`, `build`).
