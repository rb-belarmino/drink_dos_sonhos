# Implementation Plan: Estilização, Usabilidade e Completude do Painel Administrativo

**Branch**: `002-admin-panel-ui` | **Date**: 2026-12-06 | **Spec**: [spec.md](file:///Users/rodrigobelarmino/Documents/DEV/drink_dos_sonhos/specs/002-admin-panel-ui/spec.md)

**Input**: Feature specification from `/specs/002-admin-panel-ui/spec.md`

## Summary

Aprimorar a experiência visual, responsividade mobile-first e completude operacional do painel administrativo (`/admin` e `/admin/login`) da **Drink dos Sonhos**, adicionando:
- Estilização consistente com a identidade da marca (logo, paleta escura com acentos neon/dourado/verde limão) e botão de mostrar/ocultar senha no login.
- Visualização híbrida responsiva (cartões empilhados no mobile, tabela no desktop), feedback visual (toast/banner) pós-ação e estado vazio com atalho para limpar filtros.
- Filtros completos (incluindo status da comissão `Pendente`/`Pago`), ordenação (`Mais recentes` / `Data do evento`), paginação de 20 itens por página, atalho de 1 clique para alternar comissão paga/pendente em leads `Fechado`, e regra de reversão automática (zerar comissão e redefinir `commissionStatus` para `PENDENTE` ao sair de `FECHADO`).

## Technical Context

**Language/Version**: TypeScript 5.8 / Node.js (Next.js 15 App Router, React 19)
**Primary Dependencies**: Next.js 15, React 19, Tailwind CSS 3.4, Lucide React, Zod 3.25, Prisma ORM 8 SQLite
**Storage**: SQLite (`./prisma/dev.db` via `@prisma/orm-sqlite`) — sem alterações de schema
**Testing**: Vitest 3.2 (`tests/unit/*.test.ts`)
**Target Platform**: Web (Mobile-first `>= 360px` e Desktop)
**Project Type**: Full-stack Next.js Web Application
**Performance Goals**: Paginação server-side em blocos de 20 registros; renderização instantânea de filtros e feedbacks na UI
**Constraints**: Manter comissão de 5% estritamente privada às rotas `/admin` e `/api/admin/*`; preservar fuso `America/Sao_Paulo` nos filtros por data
**Scale/Scope**: Operação de administrador único; suporte fluido a centenas/milhares de leads via paginação

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Identidade Visual Fiel & Mobile-First**: PASS — Utiliza `#0A0A0D`, `#14141C`, `#FF2E93`, `#F5B731`, `#84CC16` e cartões dedicados para mobile (`md:hidden`).
- **II. Rastreabilidade Obrigatória Antes do WhatsApp**: PASS — Não altera a captação pública; fortalece a auditoria dos leads no `/admin`.
- **III. Comunicação Natural & Privacidade da Comissão**: PASS — Regra de 5% permanece isolada em `/admin` e `/api/admin/*`.
- **IV. Precificação Transparente & Cálculo Exato de Comissão (5%)**: PASS — Mantém cálculo em centavos (`Math.round(closedValueCents * 0.05)`) e garante consistência ao reverter status.
- **V. Testabilidade, Segurança & Substituição Fácil de Mídia**: PASS — Cobertura unitária ampliada para paginação, ordenação, filtro de comissão e reversão de status; reutiliza `/images/logo-drink-dos-sonhos.svg`.

*Post-Phase 1 re-check*: Todos os gates continuam aprovados sem violações ou necessidade de exceções.

## Project Structure

### Documentation (this feature)

```text
specs/002-admin-panel-ui/
├── spec.md
├── checklists/
│   └── requirements.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── admin-api.md
└── quickstart.md
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── admin/
│   │   ├── page.tsx
│   │   └── login/page.tsx
│   └── api/admin/leads/
│       ├── route.ts          # filtros (incl. commissionStatus), sort, paginação
│       ├── export/route.ts   # CSV respeitando filtros e sort
│       └── [id]/route.ts     # PATCH com reset de commissionStatus ao sair de FECHADO
├── components/admin/
│   ├── LoginForm.tsx         # logo da marca + toggle mostrar/ocultar senha
│   └── AdminDashboard.tsx    # layout cards mobile + tabela desktop, filtros, sort, paginação, toast, atalho 1-clique
└── lib/
    ├── lead-filters.ts       # extractLeadFilters, filterLeads, sortLeads, paginateLeads
    └── commission.ts         # cálculo 5% e parseReaisToCents

tests/unit/
├── lead-filters.test.ts      # testes de filtro commissionStatus, sort e paginação
└── commission.test.ts        # testes de cálculo e reversão
```

**Structure Decision**: Manter a estrutura existente de Next.js App Router, concentrando regras puras testáveis em `src/lib/lead-filters.ts` e atualizando os endpoints `/api/admin/leads/*` e os componentes `LoginForm.tsx` e `AdminDashboard.tsx`.

## Complexity Tracking

Nenhuma violação da constituição identificada.
