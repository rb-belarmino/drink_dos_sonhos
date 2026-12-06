# Data Model: Site Drink dos Sonhos & Rastreamento de Comissão (5%)

**Feature**: `001-drink-dos-sonhos` | **Date**: 2026-12-06

## Entities

### 1. `Lead` (Orçamento Capturado)

Representa cada cliente que preencheu o formulário no site antes de ser redirecionado ao WhatsApp da equipe.

| Field | Type | Constraints / Default | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String (CUID)` | PK, auto-generated | Identificador interno único (nunca enviado ao WhatsApp) |
| `name` | `String` | Required, 2–120 chars | Nome completo do cliente |
| `whatsapp` | `String` | Required, normalized digits (10–11) | WhatsApp do cliente para contato |
| `eventType` | `String` | Required | Tipo de evento (Aniversário, Casamento, Pool Party, Confraternização, Outro) |
| `eventDate` | `String` | Required, `YYYY-MM-DD`, `>= today` | Data prevista do evento |
| `location` | `String` | Required, 2–120 chars | Bairro / Cidade do evento |
| `guestCount` | `Int` | Required, `>= 1` | Quantidade estimada de convidados |
| `packageType` | `PackageType` | Required | `APENAS_DRINKS` ou `DRINKS_E_EQUIPE` |
| `notes` | `String?` | Optional, max 500 chars | Observações livres do cliente |
| `targetPhone` | `String` | Default `"5521994701146"` | Telefone WhatsApp padrão acionado (`5521994701146` ou `5521982355349`) |
| `source` | `String` | Default `"site"` | Origem do lead |
| `status` | `LeadStatus` | Default `NOVO` | Estado no funil de vendas |
| `estimatedValueCents` | `Int?` | `84900` se `APENAS_DRINKS`, `null` se equipe | Valor base estimado em centavos |
| `closedValueCents` | `Int?` | Optional, `>= 0` | Valor final negociado e fechado (em centavos) |
| `commissionRate` | `Float` | Default `0.05` | Taxa de comissão (5%) |
| `commissionCents` | `Int` | Default `0` | Comissão calculada (`Math.round(closedValueCents * 0.05)`) |
| `commissionStatus` | `CommissionStatus` | Default `PENDENTE` | Situação do pagamento da comissão |
| `internalNotes` | `String?` | Optional, max 1000 chars | Anotações privadas do administrador |
| `createdAt` | `DateTime` | Default `now()` | Data/hora de criação do registro |
| `updatedAt` | `DateTime` | Auto-updated | Data/hora da última atualização |

**Indexes**:
- `@@index([whatsapp, eventDate])` — acelera a detecção de **Possível duplicado** (`FR-013`).
- `@@index([status, createdAt])` — acelera filtros e ordenação no painel `/admin`.

---

### 2. Domínios de Valores (Validados na Aplicação e Armazenados como `String` no SQLite)

- **`PackageType`**:
  - `APENAS_DRINKS` — Pacote Apenas Drinks (**R$ 849,00** = `84900` centavos)
  - `DRINKS_E_EQUIPE` — Drinks + Equipe (Garçom / Copeiro / Fritadeira — sob negociação no WhatsApp)
- **`LeadStatus`**:
  - `NOVO`
  - `EM_NEGOCIACAO`
  - `FECHADO`
  - `CANCELADO`
- **`CommissionStatus`**:
  - `PENDENTE`
  - `PAGO`

---

### 3. Computed / View Concepts (Não Persistidos)

- **`isPossibleDuplicate` (`Boolean`)**: Calculado na listagem do `/admin` quando existe mais de um `Lead` com o mesmo `whatsapp` normalizado e a mesma `eventDate`.
- **`CommissionSummary`**: Agregação em tempo real exibida nos cards do `/admin`:
  - `totalLeads`: contagem total de leads
  - `inNegotiationCount`: contagem com status `EM_NEGOCIACAO`
  - `closedCount`: contagem com status `FECHADO`
  - `totalClosedCents`: soma de `closedValueCents` dos leads `FECHADO`
  - `totalCommissionPendingCents`: soma de `commissionCents` onde `status = FECHADO` e `commissionStatus = PENDENTE`
  - `totalCommissionPaidCents`: soma de `commissionCents` onde `status = FECHADO` e `commissionStatus = PAGO`

---

## State Transitions & Business Rules

1. **Criação (`POST /api/leads`)**:
   - `status` inicia em `NOVO`.
   - Se `packageType === "APENAS_DRINKS"`, `estimatedValueCents = 84900`; caso contrário, `null`.
   - `commissionCents = 0`, `commissionStatus = "PENDENTE"`.
2. **Atualização para `FECHADO` (`PATCH /api/admin/leads/[id]`)**:
   - Exige `closedValueCents > 0` (se `closedValueCents` não for enviado e o pacote for `APENAS_DRINKS`, o frontend pré-sugere `84900`).
   - Recalcula `commissionCents = Math.round(closedValueCents * 0.05)`.
3. **Reversão de `FECHADO` para `NOVO`, `EM_NEGOCIACAO` ou `CANCELADO`**:
   - Define `commissionCents = 0` para não somar comissão indevida nos totalizadores.
4. **Edição de `closedValueCents` em lead já `FECHADO`**:
   - Recalcula `commissionCents` imediatamente.
