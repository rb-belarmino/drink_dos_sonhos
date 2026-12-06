# Drink dos Sonhos Constitution

## Core Principles

### I. Identidade Visual Fiel & Mobile-First
Todo o site público deve refletir a identidade visual da equipe **Drink dos Sonhos** (Fernanda e Zé Luis — `@drink_dos_sonhos010`): estética noturna e festiva com fundo escuro (`#0A0A0D` / `#121218`) e acentos vibrantes em rosa neon (`#FF2E93`), dourado (`#F5B731`), verde limão (`#84CC16`) e laranja tropical (`#FB923C`). A interface deve ser projetada com prioridade **mobile-first**, garantindo carregamento rápido e conversão fluida para visitantes vindos do Instagram.

### II. Rastreabilidade Obrigatória Antes do WhatsApp (NON-NEGOTIABLE)
Nenhum fluxo de contato ou pedido de orçamento pode abrir o WhatsApp da equipe sem antes registrar o lead no banco de dados da aplicação. Como o responsável pelo site não possui acesso às mensagens recebidas nos números `(21) 99470-1146` e `(21) 98235-5349`, o salvamento prévio (nome, telefone do cliente, tipo de evento, data e pacote) é obrigatório para comprovar e auditar todos os clientes que passaram pelo site.

### III. Comunicação Natural & Privacidade da Comissão
A mensagem pré-preenchida enviada para o WhatsApp da equipe deve ser natural, cordial e limpa — **sem códigos de protocolo** e **sem qualquer menção à comissão**. A regra de negócio de **5% de comissão** é estritamente interna, acessível apenas no painel administrativo protegido (`/admin`), nunca visível para o cliente final.

### IV. Precificação Transparente & Cálculo Exato de Comissão (5%)
O cardápio e os pacotes devem apresentar claramente o **Pacote Apenas Drinks** no valor fixo de **R$ 849,00** e informar que a contratação de equipe adicional (**Garçom, Copeiro, Fritadeira/Frituras**) altera o valor mediante negociação direta pelo WhatsApp. No painel interno, toda venda marcada como fechada deve calcular automaticamente `comissão = valor_fechado * 0.05` com precisão decimal (arredondamento financeiro padrão).

### V. Testabilidade, Segurança & Substituição Fácil de Mídia
Lógicas críticas de negócio (validação de formulário de lead, geração de link `wa.me` e cálculo da comissão de 5%) devem possuir testes unitários automatizados. O painel `/admin` deve ser protegido por autenticação. Imagens provisórias devem ficar organizadas em diretório dedicado (`public/images/`) com nomes semânticos para substituição direta pelas fotos e logo oficiais da equipe.

## Restrições Técnicas e de Negócio

- **Contatos Oficiais de WhatsApp**: `(21) 99470-1146` (principal) e `(21) 98235-5349` (secundário).
- **Cardápio Base**: Caipivodka, Caipirinha, Coquetel de Frutas e Drinks Personalizados ("Seu Drink Aqui").
- **Serviços de Equipe**: Garçons, Copeiros(as) e Fritadeira/Frituras.
- **Stack Padrão**: Next.js (App Router), TypeScript, Tailwind CSS e banco de dados relacional via ORM (SQLite local para desenvolvimento, compatível com PostgreSQL em produção).

## Fluxo de Desenvolvimento & Governança

- O projeto segue o fluxo oficial do **GitHub SpecKit** (`constitution` → `specify` → `plan` → `tasks` → `implement`).
- Nenhuma funcionalidade deve violar o Princípio II (redirect direto ao WhatsApp sem persistência prévia do lead).
- Todas as especificações, planos e tarefas devem ser validados quanto ao atendimento das regras de rastreabilidade e privacidade antes da implementação.

**Version**: 1.0.0 | **Ratified**: 2026-12-06 | **Last Amended**: 2026-12-06
