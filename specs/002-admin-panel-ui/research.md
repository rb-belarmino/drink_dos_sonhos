# Research: Estilização, Usabilidade e Completude do Painel Administrativo

## 1. Paginação e Ordenação de Leads (`FR-008`)

- **Decision**: Implementar paginação de 20 itens por página (`page` e `pageSize=20`) e ordenação (`sort=created_desc` | `event_asc`) tanto na camada de utilitários/API (`/api/admin/leads`) quanto no estado da UI, mantendo a exportação CSV (`/api/admin/leads/export`) sem paginação para baixar todos os leads do filtro ativo.
- **Rationale**: A base atual já retorna todos os leads ordenados por `createdAt.desc()`. Adicionar paginação no endpoint e nos helpers em `src/lib/lead-filters.ts` garante resposta leve mesmo quando a base crescer para centenas de registros, mantendo os totalizadores (`summary` e `filteredSummary`) exatos sobre o recorte completo.
- **Alternatives considered**: Paginação apenas no client-side (descartada para evitar trafegar centenas de registros sem necessidade) ou "Carregar mais" infinito (descartada conforme decisão na clarificação).

## 2. Filtro por Status da Comissão e Reversão Automática (`FR-004`, `FR-005`)

- **Decision**: Adicionar o parâmetro `commissionStatus` (`ALL` | `PENDENTE` | `PAGO`) aos filtros de `src/lib/lead-filters.ts`, `/api/admin/leads` e `/api/admin/leads/export`. No endpoint `PATCH /api/admin/leads/[id]`, quando `nextStatus !== "FECHADO"`, forçar `commissionCents = 0` e `commissionStatus = "PENDENTE"`, ignorando eventual valor anterior de `PAGO`.
- **Rationale**: Evita inconsistência financeira onde um lead cancelado ou reaberto permaneceria marcado como `PAGO` em relatórios ou filtros de comissão.
- **Alternatives considered**: Bloquear edição de leads com comissão `PAGO` (rejeitada na clarificação por dificultar correções operacionais).

## 3. Responsividade Mobile-First & Estilização da Marca (`FR-001`, `FR-002`, `FR-003`)

- **Decision**: Utilizar layout híbrido com Tailwind CSS: lista em **cartões empilhados** (`md:hidden`) para dispositivos móveis (`>= 360px`) e **tabela estruturada** (`hidden md:block`) para telas médias/grandes, além de cabeçalho e tela de login com o logo `/images/logo-drink-dos-sonhos.svg`, alternador de visibilidade de senha (`Eye` / `EyeOff` do `lucide-react`) e banner/toast de feedback após ações.
- **Rationale**: Tabelas largas forçam scroll horizontal no celular; cartões dedicados mantêm todas as informações e botões de ação (WhatsApp, atalho Pago/Pendente, Editar, Excluir) acessíveis com o polegar sem quebrar o layout.
- **Alternatives considered**: Apenas `overflow-x-auto` na tabela (insuficiente para boa usabilidade mobile).

## 4. Atalho de 1 Clique para Pagamento de Comissão (`FR-006`)

- **Decision**: Exibir um botão de ação rápida ("Marcar Pago" / "Marcar Pendente") diretamente no cartão/linha apenas quando `lead.status === "FECHADO"`, disparando `PATCH /api/admin/leads/[id]` com `{ commissionStatus: nextStatus }`.
- **Rationale**: Reduz a prestação de contas para 1 clique após conferir os recebimentos, sem risco de alterar acidentalmente o `closedValueCents` ou `status` do funil.
- **Alternatives considered**: Exigir abertura do modal para toda troca de pagamento (mais lento para acertos em lote).
