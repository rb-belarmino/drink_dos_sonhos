# Feature Specification: Estilização, Usabilidade e Completude do Painel Administrativo

**Feature Branch**: `002-admin-panel-ui`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Spec para o painel administrativo (/admin e /admin/login): estilização alinhada à marca Drink dos Sonhos, responsividade mobile/desktop, verificação de funcionalidades faltantes e experiência completa de gestão de leads e comissões de 5%."

## Clarifications

### Session 2026-12-06

- Q: Como a listagem deve exibir grandes volumes de leads (acima de 20 registros) e permitir a ordenação? → A: Paginação de 20 leads por página (Anterior / Próxima) + ordenação por "Mais recentes" ou "Data do evento"
- Q: Como o administrador deve marcar o pagamento da comissão (`Pendente` / `Pago`) e alterar o status de um lead no dia a dia? → A: Edição completa no modal + atalho de 1 clique na lista para alternar "Pago / Pendente" em leads Fechados
- Q: O que deve acontecer com o status de pagamento da comissão caso um lead antes marcado como `Fechado` e `Pago` seja revertido para `Cancelado`, `Em Negociação` ou `Novo`? → A: Zerar a comissão (R$ 0,00) e redefinir o status de pagamento para `Pendente` automaticamente

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Experiência Visual da Marca e Responsividade Mobile/Desktop (Priority: P1)

Como parceiro administrador da **Drink dos Sonhos**, quero acessar uma tela de login e um painel administrativo com estética refinada, alinhada às cores da marca e totalmente adaptada tanto para celular quanto para computador, para acompanhar leads e comissões confortavelmente de qualquer dispositivo.

**Why this priority**: O parceiro frequentemente confere novos orçamentos pelo celular logo após receber um aviso ou ao acompanhar a movimentação do site. Uma interface bem estilizada e responsiva evita rolagem horizontal desconfortável e passa clareza imediata sobre os números.

**Independent Test**: Pode ser testado abrindo a tela de login e o painel principal em larguras mobile (375px) e desktop (1280px), verificando a consistência da paleta escura com acentos rosa neon, dourado e verde limão, legibilidade dos cards de resumo e exibição em cartões (mobile) ou tabela (desktop) sem cortes de conteúdo.

**Acceptance Scenarios**:

1. **Given** que o administrador acessa a tela de login em um celular ou computador, **When** a página carrega, **Then** visualiza a identidade da marca (logo e título Drink dos Sonhos), campo de senha com opção de mostrar/ocultar caracteres e mensagens de erro claras em caso de senha incorreta ou excesso de tentativas.
2. **Given** que o administrador está autenticado no painel em tela mobile, **When** visualiza a lista de leads, **Then** cada lead é apresentado em formato de cartão organizado com todas as informações essenciais (cliente, evento, pacote, status, valor fechado, comissão e ações) sem exigir rolagem horizontal da página.
3. **Given** que o administrador está em tela desktop, **When** visualiza o painel, **Then** vê o cabeçalho com identidade da marca, os 4 cartões de indicadores financeiros com destaque visual por categoria e a tabela completa bem espaçada.

---

### User Story 2 - Gestão Completa de Leads, Filtros e Prestação de Contas (Priority: P2)

Como parceiro administrador, quero filtrar leads por funil, período, busca textual e status de pagamento da comissão, além de visualizar observações do cliente, abrir o WhatsApp do interessado, editar valores e excluir registros de teste, para ter controle total do funil e da minha comissão de 5%.

**Why this priority**: Garante que nenhuma funcionalidade operacional falte no dia a dia de auditoria e prestação de contas com a Fernanda e o Zé Luis.

**Independent Test**: Pode ser testado aplicando filtros combinados (ex.: status "Fechado" + comissão "Pendente" + período), verificando a atualização dos indicadores resumidos, abrindo o modal de edição para conferir observações do cliente e recalcular os 5%, e excluindo um lead de teste após confirmação.

**Acceptance Scenarios**:

1. **Given** que existem leads cadastrados com diferentes status de negociação e pagamento de comissão, **When** o administrador aplica filtros por busca, status do lead, status da comissão (`Pendente`/`Pago`) ou intervalo de datas, **Then** a listagem e os cartões de resumo exibem imediatamente o recorte filtrado com indicação visual clara de que há filtros ativos e um botão para limpar todos os filtros em 1 clique.
2. **Given** que o administrador precisa falar ou conferir detalhes de um cliente, **When** visualiza um lead na listagem ou no modal de edição, **Then** enxerga as observações enviadas pelo cliente no formulário, pode acionar diretamente o link para o WhatsApp do cliente e visualizar o selo de possível duplicado quando aplicável.
3. **Given** que o administrador edita um lead e altera status, valor final ou pagamento da comissão, **When** salva as alterações no modal ou aciona o atalho de 1 clique "Pago / Pendente" em um lead `Fechado`, **Then** o painel valida valores em formato brasileiro ou decimal, recalcula a comissão de 5%, atualiza os totais e exibe confirmação visual discreta (feedback de sucesso).
4. **Given** que existe um lead de teste ou spam, **When** o administrador clica em excluir e confirma a ação, **Then** o registro é removido permanentemente e os indicadores do painel são recalculados.

---

### User Story 3 - Acessibilidade, Estados de Interface e Desempenho com Crescimento da Base (Priority: P3)

Como parceiro administrador, quero que o painel ofereça feedback visual claro durante carregamentos, estados vazios informativos, navegação fluida por teclado nos modais e paginação/carregamento progressivo quando houver muitos leads, para manter a operação ágil ao longo do tempo.

**Why this priority**: Evita degradação visual ou lentidão conforme o volume de orçamentos cresce nos próximos meses.

**Independent Test**: Pode ser testado navegando pelo modal de edição usando teclado (`Esc` para fechar), verificando o estado vazio quando um filtro não retorna resultados, e validando a paginação/exibição controlada quando a lista ultrapassa o limite por página.

**Acceptance Scenarios**:

1. **Given** que o modal de edição está aberto, **When** o administrador pressiona a tecla `Esc` ou clica fora da janela do modal, **Then** o modal é fechado sem salvar alterações pendentes.
2. **Given** que a busca ou filtro não encontra nenhum lead, **When** a listagem é atualizada, **Then** é exibido um estado vazio amigável com atalho para limpar os filtros aplicados.
3. **Given** que há grande quantidade de leads registrados, **When** o painel exibe a listagem, **Then** o administrador navega em páginas de 20 itens (Anterior / Próxima) e pode alternar a ordenação entre "Mais recentes" e "Data do evento", mantendo a exportação de planilha fiel aos filtros selecionados.

---

### Edge Cases

- **Valor digitado com ponto ou vírgula**: Ao informar o valor final fechado (ex.: `849,00`, `849.00` ou `1.200,50`), o sistema interpreta corretamente os centavos sem multiplicar o valor por engano.
- **Sessão expirada durante uso do painel**: Se a sessão expirar enquanto o administrador estiver com o painel aberto e tentar filtrar, salvar ou excluir, ele é redirecionado com segurança para a tela de login sem exibir dados sensíveis.
- **Tentativas excessivas de login**: Após múltiplas tentativas incorretas de senha em sequência, a tela de login informa claramente o bloqueio temporário de segurança.
- **Fuso horário nos filtros por data**: Leads enviados à noite no horário de Brasília (após 21h) permanecem associados ao dia calendário correto do Brasil ao filtrar por período e ao exportar a planilha.
- **Reversão de status após fechamento**: Se um lead marcado como `Fechado` (mesmo com comissão `Paga`) for revertido para `Cancelado`, `Em Negociação` ou `Novo`, a comissão calculada é zerada (`R$ 0,00`) e o status de pagamento volta automaticamente para `Pendente`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A tela de login e o painel administrativo MUST utilizar a identidade visual da **Drink dos Sonhos** (fundo escuro, acentos em rosa neon, dourado e verde limão) mantendo relação de contraste mínima WCAG AA (`>= 4.5:1` para textos normais e `>= 3:1` para títulos grandes).
- **FR-002**: O painel administrativo MUST ser totalmente responsivo, exibindo cartões individuais legíveis em telas pequenas (mobile) e tabela estruturada em telas médias/grandes (desktop).
- **FR-003**: A tela de login MUST oferecer botão para alternar a visibilidade da senha digitada e exibir mensagens claras para senha incorreta ou bloqueio temporário por excesso de tentativas.
- **FR-004**: O painel MUST permitir filtrar leads por busca textual (nome, WhatsApp ou bairro/cidade), status do funil (`Novo`, `Em Negociação`, `Fechado`, `Cancelado`), status de pagamento da comissão (`Todos`, `Pendente`, `Pago`) e intervalo de datas no horário de Brasília, além de oferecer botão para limpar filtros quando ativos.
- **FR-005**: Os cartões de resumo do painel MUST exibir os totais atualizados conforme os filtros aplicados (indicando visualmente quando exibem o recorte filtrado), manter o cálculo exato de 5% sobre negócios marcados como `Fechado` e zerar a comissão (`R$ 0,00`) redefinindo o pagamento para `Pendente` sempre que um lead sair do status `Fechado`.
- **FR-006**: Cada item de lead MUST exibir as observações enviadas pelo cliente (quando houver), selo de possível duplicado (quando houver mesmo WhatsApp e data de evento), acesso direto ao WhatsApp do cliente, atalho de 1 clique para alternar o pagamento da comissão (`Pago`/`Pendente`) em leads com status `Fechado`, e ações de editar (no modal) e excluir (com confirmação prévia).
- **FR-007**: O painel MUST exibir feedback visual claro após ações de edição ou exclusão e suportar fechamento do modal de edição via botão, tecla `Esc` ou clique externo.
- **FR-008**: A listagem do painel MUST suportar paginação de 20 leads por página (Anterior / Próxima) e seletor de ordenação entre "Mais recentes" e "Data do evento", mantendo a exportação da planilha completa para os filtros ativos.

### Key Entities

- **Lead (Orçamento)**: Registro de interesse captado pelo site contendo dados do cliente, detalhes do evento, pacote escolhido, observações do cliente, status do funil, valor final fechado, comissão calculada de 5%, status do pagamento da comissão e notas internas do administrador.
- **Resumo Financeiro do Painel**: Visão agregada de total de leads, leads em negociação, negócios fechados, volume financeiro fechado, comissão de 5% pendente e comissão de 5% paga.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das ações de gestão do administrador (filtrar, visualizar observações do cliente, abrir WhatsApp, atualizar valor/status e excluir lead de teste) são concluídas diretamente pelo painel em até 3 cliques.
- **SC-002**: Em dispositivos móveis (largura a partir de 360px), 100% das informações de cada lead ficam legíveis sem necessidade de rolagem horizontal da tela inteira.
- **SC-003**: 100% das entradas monetárias válidas nos formatos brasileiro (`849,00` / `1.200,50`) e decimal (`849.00`) produzem cálculo exato da comissão de 5% sem erros de escala.
- **SC-004**: Os 4 cartões de indicadores financeiros (Total de Leads, Negócios Fechados, Comissão Pendente e Comissão Paga) ficam visíveis acima da dobra no carregamento inicial do painel em desktop (`1280px`) com contraste WCAG AA (`>= 4.5:1`).

## Assumptions

- O painel continua sendo operado por um único perfil administrador autenticado por senha, sem necessidade de múltiplos usuários ou níveis de permissão nesta fase.
- A regra de comissão permanece fixa em 5% sobre o valor final fechado, visível exclusivamente nas rotas administrativas.
- As funcionalidades de backend já existentes (autenticação por cookie de sessão, filtros por data em horário de Brasília, cálculo de 5%, exclusão e exportação CSV) servem de base para os aprimoramentos visuais e operacionais descritos nesta especificação.
