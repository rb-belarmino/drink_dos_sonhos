# Data Model: Painel Administrativo (`002-admin-panel-ui`)

Não há alteração de schema no banco de dados (`src/prisma/contract.prisma`); o modelo `Lead` existente já contém todos os campos necessários (`notes`, `internalNotes`, `status`, `closedValueCents`, `commissionCents`, `commissionStatus`, `createdAt`, `eventDate`).

## Entidades Lógicas e Regras de Transição

### 1. Lead (Projeção Administrativa)

- **Campos exibidos**:
  - Identificação: `id`, `name`, `whatsapp`, `createdAt`, `isPossibleDuplicate`
  - Evento: `eventType`, `eventDate`, `location`, `guestCount`, `packageType`, `notes` (observações do cliente)
  - Funil & Financeiro: `status` (`NOVO` | `EM_NEGOCIACAO` | `FECHADO` | `CANCELADO`), `closedValueCents`, `commissionCents`, `commissionStatus` (`PENDENTE` | `PAGO`), `internalNotes`

### 2. Regras de Transição de Status e Comissão

- **`status === "FECHADO"`**:
  - Exige `closedValueCents > 0`.
  - Calcula `commissionCents = Math.round(closedValueCents * 0.05)`.
  - `commissionStatus` pode ser alternado entre `PENDENTE` e `PAGO` (inclusive via atalho de 1 clique).
- **`status !== "FECHADO"` (`NOVO`, `EM_NEGOCIACAO`, `CANCELADO`)**:
  - `commissionCents` é automaticamente definido como `0`.
  - `commissionStatus` é automaticamente redefinido para `"PENDENTE"`.

### 3. Estado de Consulta e Paginação (`LeadQueryState`)

- `status`: `"ALL" | "NOVO" | "EM_NEGOCIACAO" | "FECHADO" | "CANCELADO"`
- `commissionStatus`: `"ALL" | "PENDENTE" | "PAGO"`
- `search`: texto livre (nome, WhatsApp ou bairro/cidade)
- `from` / `to`: datas ISO `YYYY-MM-DD` interpretadas em `America/Sao_Paulo`
- `sort`: `"created_desc"` (padrão) | `"event_asc"`
- `page`: inteiro `>= 1` (padrão `1`), `pageSize = 20`
