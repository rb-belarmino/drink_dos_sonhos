# Contracts: Admin API & UI (`002-admin-panel-ui`)

## 1. `GET /api/admin/leads`

Retorna leads paginados, ordenados e filtrados, além dos totalizadores.

- **Query Parameters**:
  - `status`: `ALL | NOVO | EM_NEGOCIACAO | FECHADO | CANCELADO`
  - `commissionStatus`: `ALL | PENDENTE | PAGO`
  - `search`: string (busca case-insensitive em `name`, `whatsapp`, `location`)
  - `from`, `to`: `YYYY-MM-DD` (fuso `America/Sao_Paulo`)
  - `sort`: `created_desc` (padrão) | `event_asc`
  - `page`: número `>= 1` (padrão `1`)
  - `pageSize`: número `1..100` (padrão `20`)

- **Response `200 OK`**:
```json
{
  "summary": {
    "totalLeads": 42,
    "inNegotiationCount": 5,
    "closedCount": 12,
    "totalClosedCents": 1450000,
    "totalCommissionPendingCents": 25000,
    "totalCommissionPaidCents": 47500
  },
  "filteredSummary": { "...mesma estrutura sobre todos os leads que casam com os filtros..." },
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalItems": 42,
    "totalPages": 3
  },
  "leads": [ "..." ]
}
```

## 2. `GET /api/admin/leads/export`

Aceita os mesmos filtros (`status`, `commissionStatus`, `search`, `from`, `to`, `sort`) **sem paginação**, retornando `text/csv; charset=utf-8` com BOM UTF-8 e separador `;`.

## 3. `PATCH /api/admin/leads/[id]`

Atualiza status, valor fechado, status da comissão e notas internas.

- **Body (parcial)**:
  - `status?: "NOVO" | "EM_NEGOCIACAO" | "FECHADO" | "CANCELADO"`
  - `closedValueCents?: number | null`
  - `commissionStatus?: "PENDENTE" | "PAGO"`
  - `internalNotes?: string | null`
- **Comportamento**:
  - Quando `nextStatus === "FECHADO"`, valida `nextClosedValueCents > 0` e calcula `commissionCents = Math.round(nextClosedValueCents * 0.05)`.
  - Quando `nextStatus !== "FECHADO"`, força `commissionCents = 0` e `commissionStatus = "PENDENTE"`.
  - Se `commissionStatus` for enviado sozinho (atalho de 1 clique) para um lead `FECHADO`, atualiza apenas `commissionStatus` mantendo `closedValueCents` e `commissionCents`.

## 4. `DELETE /api/admin/leads/[id]`

Remove o lead especificado (exige sessão autenticada; retorna `404` se não existir).
