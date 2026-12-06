# Quickstart & Validation Guide: Drink dos Sonhos

**Feature**: `001-drink-dos-sonhos` | **Date**: 2026-12-06

## Prerequisites
- Node.js 20+ (ambiente atual: `v24.18.0`) e npm (`12.0.2`).
- Variáveis de ambiente em `.env` (baseadas em `.env.example`):
  - `DATABASE_URL="./prisma/dev.db"`
  - `ADMIN_PASSWORD` (senha do painel `/admin`)
  - `ADMIN_SESSION_SECRET` (chave secreta para assinatura HMAC do cookie)
  - `PARTNER_WEBHOOK_URL` *(opcional)* — URL para notificação assíncrona de novos leads

## Setup & Run (Prisma ORM 8)
1. Instalar dependências: `npm install`
2. Emitir contrato Prisma 8: `npx prisma contract emit`
3. Inicializar e assinar banco SQLite: `npx prisma db init --yes`
4. Executar testes unitários: `npm test`
5. Validar tipos e build: `npx tsc --noEmit && npm run build`
6. Iniciar servidor local: `npm run dev`

## End-to-End Validation Scenarios

### Scenario 1: Captação Obrigatória antes do WhatsApp (`SC-001`, `SC-002`, `SC-004`)
1. Acessar `http://localhost:3000` em viewport mobile e desktop.
2. Verificar a exibição do cardápio (Caipivodka, Caipirinha, Coquetel de Frutas, Drinks Personalizados), serviços (Garçons, Copeiros, Fritadeira) e valor **R$ 849,00** para **Apenas Drinks** (sem qualquer menção a 5% de comissão).
3. Selecionar "Apenas Drinks — R$ 849,00", preencher Nome, WhatsApp, Tipo de evento, Data futura, Bairro/Cidade e Convidados, e enviar.
4. Confirmar que `POST /api/leads` retorna `201` com `primaryWhatsappUrl` (`5521994701146`) e `secondaryWhatsappUrl` (`5521982355349`), contendo mensagem natural sem código de protocolo.

### Scenario 2: Bloqueios de Validação e Anti-Spam (`FR-012`, `FR-013`)
1. Tentar enviar formulário com data anterior a hoje → deve exibir erro de validação e não salvar nem abrir WhatsApp.
2. Enviar dois orçamentos com o mesmo WhatsApp e mesma data → ambos salvam sem bloquear o cliente e aparecem sinalizados como **Possível duplicado** no `/admin`.

### Scenario 3: Painel `/admin` & Cálculo Exato de 5% (`SC-003`, `SC-005`)
1. Acessar `http://localhost:3000/admin` sem sessão → deve exibir tela de login.
2. Fazer login com `ADMIN_PASSWORD`.
3. Localizar o lead criado no Scenario 1, alterar status para `FECHADO` com valor `849,00` → confirmar comissão exata de **R$ 42,45** nos totalizadores.
4. Alterar outro lead para `FECHADO` com valor `1.200,00` (pacote com garçom) → confirmar comissão de **R$ 60,00** e testar **Exportar CSV**.
