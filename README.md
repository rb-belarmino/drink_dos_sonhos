# Drink dos Sonhos

Site oficial de divulgação da equipe de eventos **Drink dos Sonhos** (**Fernanda e Zé Luis** — `@drink_dos_sonhos010`), com captação obrigatória de leads antes do encaminhamento ao WhatsApp e painel administrativo privado para gestão de orçamentos e cálculo automático de comissão (5%).

## Funcionalidades

### Landing Page (`/`)
- **Identidade visual**: tema escuro festivo (`#0A0A0D`) com acentos em rosa neon (`#FF2E93`), dourado (`#F5B731`), verde limão (`#84CC16`) e laranja (`#FB923C`), otimizado para dispositivos móveis (mobile-first).
- **Cardápio & Equipe**: apresentação dos drinks (**Caipivodka**, **Caipirinha**, **Coquetel de Frutas** e **Drinks Personalizados — "Seu Drink Aqui"**) e serviços adicionais (**Garçons**, **Copeiros(as)** e **Fritadeira/Frituras**).
- **Pacotes transparentes**: **Apenas Drinks (R$ 849,00)** e **Drinks + Equipe (sob negociação via WhatsApp)** com pré-seleção automática no formulário.
- **Captação antes do WhatsApp**:
  - Validação com Zod (bloqueio de datas passadas em `America/Sao_Paulo` e normalização de WhatsApp brasileiro).
  - Proteção anti-spam com campo honeypot invisível e rate limiting por IP.
  - Persistência prévia no banco antes de abrir o WhatsApp principal `(21) 99470-1146`, exibindo também o botão alternativo `(21) 98235-5349` na tela de confirmação.
  - Notificação assíncrona opcional para o parceiro via `PARTNER_WEBHOOK_URL`.

### Painel Administrativo (`/admin` e `/admin/login`)
- **Autenticação segura**: login por senha com cookie `HttpOnly` assinado via HMAC-SHA256 e proteção contra força bruta (`loginRateLimiter`).
- **Indicadores financeiros (KPIs)**: Total de Leads, Negócios Fechados, Comissão 5% Pendente e Comissão 5% Paga (atualizados conforme filtros ativos).
- **Gestão completa de leads**:
  - Layout responsivo em cartões no mobile e tabela no desktop.
  - Filtros por busca (nome, WhatsApp ou bairro), status do funil (`Novo`, `Em Negociação`, `Fechado`, `Cancelado`), status da comissão (`Pendente`, `Paga`) e período (horário de Brasília).
  - Ordenação por **Mais recentes** ou **Data do evento** e paginação de 20 registros por página.
  - Sinalização automática de **Possível duplicado** (mesmo WhatsApp + mesma data de evento).
  - Exibição das observações enviadas pelo cliente, link direto para o WhatsApp, atalho de 1 clique para alternar comissão `Paga / Pendente`, modal de edição com cálculo automático de 5% e exclusão segura.
  - Exportação em **CSV** (`;`, UTF-8 com BOM) respeitando os filtros e ordenação ativos.

---

## Stack Tecnológica

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Estilização**: Tailwind CSS 3.4 + Lucide React
- **Validação**: Zod
- **Banco de Dados**: PostgreSQL (Neon) com Prisma ORM 8 (`@prisma/orm-postgres` + `pg`)
- **Testes**: Vitest

---

## Como Rodar Localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha os valores:

```bash
cp .env.example .env
```

Variáveis suportadas:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | String de conexão PostgreSQL (ex.: Neon com `?sslmode=require`) |
| `ADMIN_PASSWORD` | Sim | Senha de acesso ao painel `/admin` |
| `ADMIN_SESSION_SECRET` | Sim (prod) | Chave secreta aleatória (32+ caracteres) para assinatura da sessão |
| `PARTNER_WEBHOOK_URL` | Não | URL de webhook para receber aviso em tempo real a cada novo lead |
| `NEXT_PUBLIC_SITE_URL` | Não | URL pública do site para metadados Open Graph / Twitter |

### 3. Inicializar o banco de dados

```bash
npm run db:init
```

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse:
- Site público: `http://localhost:3000`
- Painel administrativo: `http://localhost:3000/admin`

---

## Scripts Disponíveis

- `npm run dev` — inicia o servidor Next.js em modo desenvolvimento
- `npm run build` — gera o build de produção
- `npm run start` — inicia o servidor em modo produção
- `npm test` — executa os testes unitários com Vitest
- `npm run test:watch` — executa os testes em modo watch
- `npm run contract:emit` — gera `src/prisma/contract.json` e `src/prisma/contract.d.ts` a partir de `src/prisma/contract.prisma`
- `npm run db:init` — cria as tabelas iniciais no banco PostgreSQL
- `npm run db:update` — sincroniza alterações do contrato com o banco

---

## Imagens do Projeto

As imagens provisórias estão em `public/images/` e podem ser substituídas pelas mídias oficiais da equipe mantendo os nomes ou atualizando as referências nos componentes:

- `public/images/logo-drink-dos-sonhos.svg`
- `public/images/hero-drinks.svg`
- `public/images/equipe-evento.svg`
- `public/images/galeria-1.svg` a `public/images/galeria-4.svg`

---

## Deploy na Vercel (com Neon PostgreSQL)

1. Crie um banco PostgreSQL no **Neon** e copie a connection string.
2. Execute uma vez localmente para criar a tabela `Lead` no Neon:
   ```bash
   DATABASE_URL="postgresql://SUA_URL_DO_NEON?sslmode=require" npm run db:init
   ```
3. No painel da **Vercel**, vá em **Settings → Environment Variables** e cadastre `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (marcando-as como **Secret**), além das opcionais `PARTNER_WEBHOOK_URL` e `NEXT_PUBLIC_SITE_URL`.
4. Faça o deploy via push no Git ou clique em **Redeploy**.
