# Implementation Plan: Site Drink dos Sonhos & Rastreamento de Comissão (5%)

**Branch**: `001-drink-dos-sonhos` | **Date**: 2026-12-06 | **Spec**: [spec.md](file:///Users/rodrigobelarmino/Documents/DEV/drink_dos_sonhos/specs/001-drink-dos-sonhos/spec.md)

**Input**: Feature specification from `/specs/001-drink-dos-sonhos/spec.md`

## Summary

Aplicação web full-stack em **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM 8 (`@prisma/orm-sqlite`)** composta por:
1. **Landing Page Mobile-First** fiel à identidade visual do `@drink_dos_sonhos010` (Fernanda e Zé Luis), exibindo cardápio de drinks, serviços de equipe e pacotes (**Apenas Drinks — R$ 849,00** vs. **Drinks + Equipe — Sob negociação**).
2. **Fluxo de Orçamento com Persistência Obrigatória (`POST /api/leads`)**: captura Nome, WhatsApp, Tipo de Evento, Data futura, Bairro/Cidade, Qtd. de convidados e Pacote, aplica proteção anti-spam (honeypot + rate-limit) e notificação opcional assíncrona, e só então libera o redirecionamento para o WhatsApp `(21) 99470-1146` (padrão) ou `(21) 98235-5349` (secundário) com mensagem natural sem código nem menção à comissão.
3. **Painel Administrativo Privado (`/admin`)**: protegido por sessão HMAC-SHA256, permitindo filtrar leads, sinalizar possíveis duplicados, registrar valores fechados, calcular automaticamente a **comissão de 5%** com precisão em centavos e exportar CSV.

## Technical Context

**Language/Version**: TypeScript 5.x + Node.js 24 (`v24.18.0`)

**Primary Dependencies**: Next.js 15+ (App Router), React 19, Tailwind CSS, Prisma ORM 8 (`prisma` + `@prisma/orm-sqlite`), Zod, Lucide React

**Storage**: SQLite (`./prisma/dev.db`) via `@prisma/orm-sqlite` (driver nativo `node:sqlite` do Node 24) com contrato em `src/prisma/contract.prisma` e `prisma.config.ts`

**Testing**: Vitest (testes unitários de regras de negócio: cálculo de comissão 5%, validação Zod, detecção de duplicidade, rate limiter e gerador de URL WhatsApp)

**Target Platform**: Web (Mobile-first responsivo para visitantes do Instagram + Desktop para gestão no `/admin`)

**Project Type**: Full-stack Web Application (Next.js App Router único)

**Performance Goals**: Carregamento inicial rápido (<2s em 4G mobile), submissão de lead <500ms, recálculo instantâneo de comissão no `/admin`

**Constraints**: Zero redirecionamento ao WhatsApp sem persistência prévia no banco; zero exposição da comissão de 5% ou código de protocolo em rotas públicas/mensagens; imagens provisórias isoladas em `public/images/`

**Scale/Scope**: Landing page + 1 fluxo de orçamento + 1 painel `/admin` com 5 endpoints API; volume inicial esperado de dezenas a centenas de leads/mês

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio da Constituição | Status | Como o Design Atende |
| :--- | :--- | :--- |
| **I. Identidade Visual Fiel & Mobile-First** | PASS | Tema escuro (`#0A0A0D` / `#121218`) com tokens Tailwind para rosa neon (`#FF2E93`), dourado (`#F5B731`), verde limão (`#84CC16`) e laranja (`#FB923C`); layout responsivo mobile-first. |
| **II. Rastreabilidade Obrigatória Antes do WhatsApp** | PASS | Nenhum link `wa.me` é renderizado antes da resposta `201` de `POST /api/leads` confirmando gravação no Prisma/SQLite. |
| **III. Comunicação Natural & Privacidade da Comissão** | PASS | `buildWhatsAppUrl` gera texto natural sem ID/código e sem menção a comissão; `commissionRate` e `commissionCents` existem apenas no banco e nas rotas protegidas `/api/admin/*`. |
| **IV. Precisão de Preços & Comissão de 5%** | PASS | Card exibe `R$ 849,00` fixo para Apenas Drinks e negociação via WhatsApp para equipe; servidor calcula `Math.round(closedValueCents * 0.05)` em centavos inteiros. |
| **V. Testabilidade, Segurança & Mídia Substituível** | PASS | Vitest cobre funções puras e validações; `/admin` protegido por cookie HMAC `HttpOnly`; imagens provisórias em `public/images/` com nomes semânticos. |

*Post-Phase 1 Re-check*: Todas as entidades (`data-model.md`) e contratos (`contracts/api.md`) mantêm conformidade total com os 5 princípios sem necessidade de exceções.

## Project Structure

### Documentation (this feature)

```text
specs/001-drink-dos-sonhos/
├── spec.md              # Especificação funcional e clarificações
├── plan.md              # Este arquivo (/speckit-plan)
├── research.md          # Phase 0: Decisões técnicas e alternativas
├── data-model.md        # Phase 1: Modelo Prisma, enums e transições
├── quickstart.md        # Phase 1: Guia de setup e cenários de validação
├── contracts/
│   └── api.md           # Phase 1: Contratos REST (/api/leads, /api/admin/*)
└── tasks.md             # Phase 2 (/speckit-tasks — ainda não criado)
```

### Source Code (repository root)

```text
prisma.config.ts                 # Configuração Prisma ORM 8 (contract + SQLite path)

public/
└── images/                      # Imagens provisórias organizadas para substituição futura
    ├── logo-drink-dos-sonhos.svg
    ├── hero-drinks.svg
    ├── equipe-evento.svg
    └── galeria-*.svg

src/
├── prisma/
│   ├── contract.prisma          # Contrato de dados Prisma 8 (modelo Lead e índices)
│   ├── contract.json            # Artefato emitido por `prisma contract emit`
│   ├── contract.d.ts            # Tipagens emitidas por `prisma contract emit`
│   └── db.ts                    # Cliente SQLite `@prisma/orm-sqlite/runtime` (`db.orm.Lead`)
├── app/
│   ├── layout.tsx               # Fontes, metadata SEO e tema escuro global
│   ├── page.tsx                 # Landing Page Drink dos Sonhos (Hero, Cardápio, Equipe, Preços, Galeria, Orçamento)
│   ├── admin/
│   │   ├── page.tsx             # Painel /admin (Server Component verifica sessão)
│   │   └── login/
│   │       └── page.tsx         # Tela de login do administrador
│   └── api/
│       ├── leads/
│       │   └── route.ts         # POST /api/leads (público: valida, salva, notifica, retorna wa.me)
│       └── admin/
│           ├── login/route.ts   # POST /api/admin/login
│           ├── logout/route.ts  # POST /api/admin/logout
│           └── leads/
│               ├── route.ts     # GET /api/admin/leads
│               ├── [id]/route.ts # PATCH /api/admin/leads/[id]
│               └── export/route.ts # GET /api/admin/leads/export (CSV)
├── components/
│   ├── landing/
│   │   ├── HeroSection.tsx
│   │   ├── DrinksMenuSection.tsx
│   │   ├── TeamServicesSection.tsx
│   │   ├── PricingSection.tsx
│   │   ├── GallerySection.tsx
│   │   ├── QuoteFormSection.tsx # Formulário + estado pós-envio com botões wa.me principal/secundário
│   │   └── Footer.tsx
│   └── admin/
│       ├── AdminDashboard.tsx   # Cards resumo, filtros, tabela, badge duplicado e modal de edição
│       └── LoginForm.tsx
└── lib/
    ├── prisma.ts                # Singleton PrismaClient
    ├── auth.ts                  # Assinatura e verificação HMAC-SHA256 do cookie /admin
    ├── commission.ts            # Cálculo exato de 5% em centavos e formatação BRL
    ├── validation.ts            # Schemas Zod (createLeadSchema, updateLeadSchema) + bloqueio data passada
    ├── whatsapp.ts              # Construtor de URLs wa.me sem código nem menção a comissão
    ├── rate-limit.ts            # Rate limiter em memória por IP
    ├── notify.ts                # Notificação assíncrona opcional (PARTNER_WEBHOOK_URL)
    └── duplicates.ts            # Detecção de possível duplicidade (whatsapp + eventDate)

tests/
└── unit/
    ├── commission.test.ts
    ├── validation.test.ts
    ├── whatsapp.test.ts
    ├── duplicates.test.ts
    └── rate-limit.test.ts
```

**Structure Decision**: Projeto único em Next.js App Router (`src/`) com separação clara entre componentes de interface (`landing/` vs `admin/`), regras de negócio puras testáveis em `src/lib/` e contratos API em `src/app/api/`.

## Complexity Tracking

Nenhuma violação à Constituição identificada.
