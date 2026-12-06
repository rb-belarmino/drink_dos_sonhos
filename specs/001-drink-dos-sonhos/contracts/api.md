# API Contracts: Site Drink dos Sonhos

**Feature**: `001-drink-dos-sonhos` | **Date**: 2026-12-06

---

## 1. `POST /api/leads` (Público)

Captura e persiste um novo lead antes do redirecionamento ao WhatsApp.

### Request Body (`application/json`)
```json
{
  "name": "Mariana Silva",
  "whatsapp": "(21) 99999-8888",
  "eventType": "Aniversário",
  "eventDate": "2026-12-20",
  "location": "Barra da Tijuca, RJ",
  "guestCount": 50,
  "packageType": "APENAS_DRINKS",
  "notes": "Festa na piscina à tarde",
  "companyWebsite": ""
}
```
- `companyWebsite`: campo **honeypot** invisível; se preenchido, retorna `400` sem salvar.
- `eventDate`: formato `YYYY-MM-DD`, deve ser `>= data atual`.
- Rate limit: máximo 5 requisições por IP a cada 10 minutos (`429 Too Many Requests` se excedido).

### Response `201 Created`
```json
{
  "ok": true,
  "primaryWhatsappUrl": "https://wa.me/5521994701146?text=...",
  "secondaryWhatsappUrl": "https://wa.me/5521982355349?text=..."
}
```
> **Nota de Privacidade**: A resposta pública não expõe `id` interno, taxa de comissão nem qualquer dado administrativo. O texto das URLs `wa.me` é natural e não contém códigos de protocolo.

### Error Responses
- `400 Bad Request`: `{ "ok": false, "error": "Mensagem clara de validação", "fieldErrors": { ... } }`
- `429 Too Many Requests`: `{ "ok": false, "error": "Muitas tentativas. Aguarde alguns minutos e tente novamente." }`
- `500 Internal Server Error`: `{ "ok": false, "error": "Não foi possível registrar seu pedido. Tente novamente." }`

---

## 2. `POST /api/admin/login` & `POST /api/admin/logout`

### `POST /api/admin/login`
- **Body**: `{ "password": "..." }`
- **Response `200 OK`**: Define cookie `HttpOnly` assinado (`dds_admin_session`) e retorna `{ "ok": true }`.
- **Response `401 Unauthorized`**: `{ "ok": false, "error": "Senha incorreta." }`

### `POST /api/admin/logout`
- Remove o cookie `dds_admin_session` e retorna `{ "ok": true }`.

---

## 3. `GET /api/admin/leads` (Protegido)

Lista leads filtrados e totalizadores de comissão.

### Query Params
- `status` (opcional): `ALL | NOVO | EM_NEGOCIACAO | FECHADO | CANCELADO`
- `search` (opcional): busca por nome, WhatsApp ou bairro/cidade
- `from` / `to` (opcional): filtro de data de criação (`YYYY-MM-DD`)

### Response `200 OK`
```json
{
  "summary": {
    "totalLeads": 12,
    "inNegotiationCount": 3,
    "closedCount": 4,
    "totalClosedCents": 439600,
    "totalCommissionPendingCents": 13490,
    "totalCommissionPaidCents": 8490
  },
  "leads": [
    {
      "id": "cm...",
      "name": "Mariana Silva",
      "whatsapp": "21999998888",
      "eventType": "Aniversário",
      "eventDate": "2026-12-20",
      "location": "Barra da Tijuca, RJ",
      "guestCount": 50,
      "packageType": "APENAS_DRINKS",
      "notes": "Festa na piscina à tarde",
      "status": "FECHADO",
      "estimatedValueCents": 84900,
      "closedValueCents": 84900,
      "commissionRate": 0.05,
      "commissionCents": 4245,
      "commissionStatus": "PENDENTE",
      "internalNotes": "Confirmado com Fernanda",
      "isPossibleDuplicate": false,
      "createdAt": "2026-12-06T14:20:00.000Z"
    }
  ]
}
```
- **Response `401 Unauthorized`**: se não autenticado.

---

## 4. `PATCH /api/admin/leads/[id]` (Protegido)

Atualiza status, valor fechado, status do pagamento da comissão e notas internas.

### Request Body (`application/json`)
```json
{
  "status": "FECHADO",
  "closedValueCents": 120000,
  "commissionStatus": "PENDENTE",
  "internalNotes": "Fechado pacote com 1 garçom"
}
```
- Se `status === "FECHADO"`, `closedValueCents` deve ser `> 0` e `commissionCents` é recalculado no servidor (`Math.round(closedValueCents * 0.05)`).
- Se `status !== "FECHADO"`, `commissionCents` é zerado (`0`).

### Response `200 OK`
Retorna o objeto `Lead` atualizado.

---

## 5. `GET /api/admin/leads/export` (Protegido)

Exporta os leads filtrados (mesmos query params de `GET /api/admin/leads`) em formato **CSV** (`text/csv; charset=utf-8` com BOM `\uFEFF`), contendo:
`Data Registro,Nome,WhatsApp,Tipo Evento,Data Evento,Local,Convidados,Pacote,Status,Valor Fechado (R$),Comissão 5% (R$),Status Comissão,Notas Internas`.
