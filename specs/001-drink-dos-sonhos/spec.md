# Feature Specification: Site Drink dos Sonhos & Rastreamento de Comissão (5%)

**Feature Branch**: `001-drink-dos-sonhos`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Site de divulgação para a equipe de eventos Drink dos Sonhos (@drink_dos_sonhos010 — Fernanda e Zé Luis) com layout fiel ao Instagram, captação obrigatória de leads antes do WhatsApp para visibilidade do parceiro e painel interno de cálculo de comissão de 5%."

## Clarifications

### Session 2026-12-06

- Q: Quais informações adicionais de evento (como local/bairro e quantidade de convidados) devem ser obrigatórias no formulário de orçamento e na descrição do pacote de R$ 849,00? → A: Incluir Bairro/Cidade e Qtd. estimada de convidados no formulário; exibir R$ 849,00 como valor base "Apenas Drinks"
- Q: Como o site deve direcionar o cliente entre os dois números de WhatsApp da equipe — (21) 99470-1146 e (21) 98235-5349 — após o envio do formulário? → A: Padrão automático para (21) 99470-1146, com botão secundário para (21) 98235-5349 na tela pós-envio
- Q: Quando um novo cliente enviar um orçamento pelo site, como você quer ser avisado além do registro salvo no painel /admin? → A: Salvar no /admin + suporte a notificação opcional via e-mail/webhook quando configurada
- Q: Como o formulário público de orçamento deve lidar com proteção contra spam/robôs e aviso de privacidade (LGPD) ao coletar nome e telefone? → A: Honeypot invisível + limite de requisições + frase simples de privacidade (sem CAPTCHA visual)
- Q: Como o sistema deve validar a data do evento e lidar caso o mesmo cliente (mesmo WhatsApp) envie o formulário mais de uma vez? → A: Bloquear datas passadas; salvar novo envio e sinalizar no /admin se houver mesmo WhatsApp + mesma data

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Solicitar Orçamento via Site com Registro Prévio antes do WhatsApp (Priority: P1)

Como cliente interessado em contratar a **Drink dos Sonhos** para um evento (aniversário, casamento, pool party ou confraternização), quero preencher meus dados e escolher o pacote desejado no site para iniciar uma conversa no WhatsApp da equipe e fechar meu evento.

**Why this priority**: É o fluxo central de conversão do site e a única garantia de que o parceiro terá visibilidade de cada cliente que passou pelo site, já que não possui acesso ao WhatsApp da Fernanda e do Zé Luis.

**Independent Test**: Pode ser testado preenchendo o formulário de orçamento com dados válidos, verificando que o registro foi salvo no banco de dados com status `Novo` e que o link gerado abre o WhatsApp (`wa.me`) para `(21) 99470-1146` ou `(21) 98235-5349` com uma mensagem natural e sem códigos de protocolo.

**Acceptance Scenarios**:

1. **Given** que o visitante está na página inicial e clica em qualquer botão de orçamento ou contratação, **When** ele visualiza o formulário de orçamento, **Then** deve preencher obrigatoriamente: Nome completo, WhatsApp para contato, Tipo de evento, Data do evento, Bairro/Cidade, Quantidade estimada de convidados e Pacote desejado ("Apenas Drinks — R$ 849,00" ou "Drinks + Equipe — Sob negociação").
2. **Given** que o visitante preencheu todos os campos obrigatórios corretamente, **When** ele clica em "Enviar e Falar no WhatsApp", **Then** o sistema persiste o lead no banco de dados com `origem = "site"`, `taxa_comissao = 0.05` e status `Novo`, e só após a confirmação de salvamento redireciona para o WhatsApp da equipe com a mensagem formatada naturalmente (sem código de protocolo e sem menção à comissão).
3. **Given** que o visitante deixou campos obrigatórios vazios ou informou um telefone inválido, **When** ele tenta enviar o formulário, **Then** o sistema bloqueia o envio, exibe mensagens claras de validação e não redireciona ao WhatsApp.
4. **Given** que o lead foi salvo com sucesso, **When** a tela pós-envio é exibida e o redirecionamento padrão ocorre para o número principal `(21) 99470-1146`, **Then** o cliente também visualiza um botão secundário para abrir a conversa no número alternativo `(21) 98235-5349` (inclusive como fallback caso o navegador bloqueie pop-ups).

---

### User Story 2 - Explorar Serviços, Cardápio e Identidade Visual Drink dos Sonhos (Priority: P2)

Como visitante vindo do Instagram `@drink_dos_sonhos010` ou de divulgação online, quero visualizar os tipos de drinks, serviços de equipe, valores base e fotos dos eventos em um layout atrativo e fiel à marca para decidir contratar a equipe.

**Why this priority**: A apresentação visual e a clareza de preços (R$ 849,00 apenas drinks vs. negociação com garçom/equipe) aumentam a confiança e a taxa de preenchimento do formulário de orçamento.

**Independent Test**: Pode ser testado acessando a página inicial em dispositivos mobile e desktop e verificando a renderização completa das seções: Hero com marca/responsáveis, Cardápio de Drinks, Serviços de Equipe, Pacotes/Preços, Galeria de Fotos e Rodapé com links.

**Acceptance Scenarios**:

1. **Given** que o visitante acessa a página inicial no celular ou computador, **When** a página carrega, **Then** exibe o tema escuro festivo com acentos em rosa neon, dourado, verde limão e laranja, destacando os responsáveis **Fernanda e Zé Luis** e a marca **Drink dos Sonhos**.
2. **Given** que o visitante navega até a seção de cardápio e serviços, **When** lê as opções, **Then** visualiza os 4 tipos de drinks (**Caipivodka**, **Caipirinha**, **Coquetel de Frutas** e **Drinks Personalizados — "Seu Drink Aqui"**) e os serviços adicionais de equipe (**Garçons**, **Copeiros** e **Fritadeira/Frituras**).
3. **Given** que o visitante verifica os valores, **When** compara os pacotes, **Then** vê claramente o **Pacote Apenas Drinks por R$ 849,00** e a informação de que a inclusão de **Garçom ou equipe completa** altera o valor mediante negociação pelo WhatsApp.
4. **Given** que o visitante clica em "Escolher este pacote" em qualquer card de preço, **When** o formulário de orçamento é aberto/focado, **Then** o pacote correspondente já vem pré-selecionado para agilizar o envio.

---

### User Story 3 - Painel Privado de Leads e Comissões de 5% (Priority: P3)

Como parceiro responsável pelo site, quero acessar um painel administrativo protegido por senha (`/admin`) para visualizar todos os clientes que preencheram o formulário no site, atualizar o status da negociação e calcular automaticamente minha comissão de 5% sobre os negócios fechados.

**Why this priority**: Resolve o problema central de visibilidade: mesmo sem acesso às conversas no WhatsApp da equipe, o parceiro tem o registro completo de quem veio pelo site, quando veio, e quanto tem a receber de comissão.

**Independent Test**: Pode ser testado acessando `/admin`, autenticando com a senha configurada, localizando um lead criado na User Story 1, alterando seu status para `Fechado` com valor final de `R$ 1.200,00` e verificando que a comissão exibida é exatamente `R$ 60,00` (5%).

**Acceptance Scenarios**:

1. **Given** que um usuário não autenticado tenta acessar `/admin`, **When** a rota é carregada, **Then** é exibida uma tela de login solicitando a senha administrativa, sem expor nenhum dado de leads ou comissões.
2. **Given** que o administrador está autenticado no `/admin`, **When** visualiza o painel, **Then** vê indicadores resumidos (Total de Leads, Leads em Negociação, Negócios Fechados, Valor Total Fechado e Comissão Total de 5% a receber/paga) e a tabela detalhada de leads ordenados do mais recente para o mais antigo.
3. **Given** que um cliente fechou o Pacote Apenas Drinks (R$ 849,00) ou negociou um pacote com garçom por outro valor (ex: R$ 1.400,00), **When** o administrador edita o lead, altera o status para `Fechado` e informa o valor final da venda, **Then** o sistema calcula e persiste automaticamente `comissao = valor_final * 0.05` e permite marcar se a comissão já foi `Paga` ou está `Pendente`.
4. **Given** que o administrador deseja filtrar ou prestar contas com a equipe, **When** aplica filtros por status ou período e clica em "Exportar CSV", **Then** baixa uma planilha com os leads filtrados e os respectivos valores de comissão.

---

### Edge Cases

- **Falha ao salvar lead antes do WhatsApp**: Se houver erro de rede ou falha no servidor ao tentar registrar o lead, o site exibe uma mensagem amigável pedindo para tentar novamente e **não** redireciona silenciosamente para o WhatsApp sem registro (ou informa claramente antes de qualquer fallback).
- **Falha na notificação opcional ao parceiro**: Se o webhook/e-mail opcional de aviso falhar após o lead já ter sido salvo no banco, o sistema registra o erro internamente e **não** bloqueia o redirecionamento do cliente para o WhatsApp.
- **Envio automatizado ou excesso de requisições**: Submissões que preencherem o campo oculto (honeypot) ou excederem o limite de requisições por IP são rejeitadas sem gravar lixo no painel `/admin`, exibindo mensagem amigável em caso de excesso de tentativas.
- **Data passada ou lead repetido**: O formulário rejeita datas anteriores ao dia atual. Caso um mesmo número de WhatsApp envie mais de um orçamento para a mesma data de evento, o registro é salvo normalmente (sem bloquear o cliente) e marcado no `/admin` com um selo visual de **Possível duplicado**.
- **Submissões duplicadas (duplo clique)**: O botão de envio deve entrar em estado de carregamento (`Enviando...`) após o primeiro clique para evitar dois registros idênticos no banco.
- **Alteração de valor após fechamento**: Se o administrador editar o `valor_fechado` de um lead já marcado como `Fechado` (ou reverter o status para `Cancelado`), o valor da comissão de 5% e os totalizadores do painel devem ser recalculados imediatamente.
- **Substituição de imagens**: Enquanto as fotos definitivas não forem adicionadas em `public/images/`, o layout não pode quebrar nem exibir ícones de imagem corrompida caso um arquivo provisório seja substituído mantendo o nome esperado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST exibir uma landing page responsiva (mobile-first) com a identidade visual da **Drink dos Sonhos** (fundo escuro `#0A0A0D`, acentos rosa neon, dourado, verde limão e laranja) e menção aos responsáveis **Fernanda e Zé Luis** (`@drink_dos_sonhos010`).
- **FR-002**: O sistema MUST apresentar o cardápio de drinks (**Caipivodka**, **Caipirinha**, **Coquetel de Frutas**, **Drinks Personalizados**) e os serviços de equipe (**Garçons**, **Copeiros**, **Fritadeira/Frituras**).
- **FR-003**: O sistema MUST exibir claramente o preço base de **R$ 849,00** para o **Pacote Apenas Drinks** e informar que pacotes com **Garçom / Equipe** têm valor alterado sob negociação via WhatsApp.
- **FR-004**: O sistema MUST impedir qualquer redirecionamento direto para o WhatsApp sem antes capturar e persistir os dados do cliente (Nome, WhatsApp, Tipo de Evento, Data do Evento, Bairro/Cidade, Quantidade estimada de convidados, Pacote escolhido e Observações opcionais) no banco de dados.
- **FR-005**: Após persistir o lead com sucesso, o sistema MUST direcionar o cliente por padrão para o WhatsApp principal `(21) 99470-1146` e exibir na tela de confirmação a opção secundária `(21) 98235-5349`, sempre com mensagem natural pré-preenchida contendo os dados do evento, **sem incluir código de protocolo** e **sem mencionar comissão**.
- **FR-006**: O sistema MUST omitir completamente qualquer menção à regra de comissão de 5% nas páginas públicas e mensagens ao cliente.
- **FR-007**: O sistema MUST disponibilizar um painel administrativo em `/admin` protegido por autenticação por senha.
- **FR-008**: No painel `/admin`, o administrador MUST poder visualizar todos os leads capturados, filtrar por status (`Novo`, `Em Negociação`, `Fechado`, `Cancelado`), registrar o valor final negociado, marcar o pagamento da comissão (`Pendente` / `Pago`) e adicionar anotações internas.
- **FR-009**: O sistema MUST calcular automaticamente a comissão de **5%** (`valor_fechado * 0.05`) para todo lead com status `Fechado` e exibir os totais consolidados no painel `/admin`.
- **FR-010**: O painel `/admin` MUST permitir exportar a listagem de leads e comissões em formato CSV.
- **FR-011**: Ao persistir um novo lead, o sistema SHOULD disparar uma notificação assíncrona opcional (via webhook ou e-mail, quando configurada no ambiente) para avisar o parceiro em tempo real, sem bloquear a resposta ao cliente caso a notificação falhe.
- **FR-012**: O formulário de orçamento MUST incluir proteção anti-spam (campo honeypot invisível e limitação básica de requisições por IP) e exibir aviso discreto informando que os dados serão utilizados apenas para retorno do orçamento, sem uso de CAPTCHA visual.
- **FR-013**: O formulário de orçamento MUST bloquear datas de evento anteriores à data atual, e o painel `/admin` MUST sinalizar visualmente leads que possuam o mesmo WhatsApp e mesma data de evento como possíveis duplicados.

### Key Entities

- **Lead (Orçamento)**: Representa um cliente interessado capturado pelo site. Atributos principais: identificador único (`id`), nome do cliente (`name`), telefone/WhatsApp (`whatsapp`), tipo de evento (`eventType`), data do evento (`eventDate`), bairro/cidade (`location`), quantidade estimada de convidados (`guestCount`), pacote selecionado (`packageType`: `APENAS_DRINKS` ou `DRINKS_E_EQUIPE`), número de destino (`targetPhone`: `5521994701146` ou `5521982355349`), observações do cliente (`notes`), status do funil (`status`: `NOVO`, `EM_NEGOCIACAO`, `FECHADO`, `CANCELADO`), valor estimado (`estimatedValueCents`: `84900` quando apenas drinks), valor final fechado (`closedValueCents`), taxa de comissão (`commissionRate`: `0.05`), valor calculado da comissão (`commissionCents`), status do pagamento da comissão (`commissionStatus`: `PENDENTE`, `PAGO`), notas internas (`internalNotes`) e data/hora de criação (`createdAt`).
- **Pacote / Serviço (Catálogo)**: Representa as ofertas exibidas na vitrine (Apenas Drinks — R$ 849,00; Drinks + Equipe — Sob negociação; itens do cardápio e serviços de apoio).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos contatos iniciados pelo site rumo ao WhatsApp possuem registro prévio correspondente salvo no banco de dados antes da abertura do link `wa.me`.
- **SC-002**: O visitante consegue preencher o formulário e ser redirecionado ao WhatsApp em menos de 60 segundos, tanto em telas mobile quanto desktop.
- **SC-003**: O cálculo da comissão de 5% apresenta precisão exata em 100% dos casos (ex.: `R$ 849,00` → `R$ 42,45`), sem divergência de arredondamento.
- **SC-004**: Nenhuma rota ou componente público exibe informações sobre a comissão de 5% nem envia código de protocolo na mensagem do WhatsApp.
- **SC-005**: O administrador consegue localizar um lead, atualizar seu status para `Fechado` e visualizar o total de comissão atualizado em até 3 cliques no painel `/admin`.

## Assumptions

- As imagens atuais (logo e fotos de eventos) serão provisórias em `public/images/`, estruturadas para substituição simples pelas mídias oficiais da Fernanda e do Zé Luis posteriormente.
- Não há integração automática com a API oficial paga do WhatsApp Business (para ler conversas recebidas nos aparelhos da equipe); por isso, o registro prévio no site + painel `/admin` é o mecanismo oficial de controle e auditoria do parceiro.
- O acesso ao painel `/admin` será realizado inicialmente por um único administrador (o parceiro dono do site) utilizando senha configurada via variável de ambiente.
