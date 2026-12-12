# Feature Specification: Imagens Reais do Cardápio e Galeria

**Feature Branch**: `003-unsplash-drink-images`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Adicionar imagens reais (do Unsplash, armazenadas localmente) nos 4 cards do cardápio de drinks e substituir os placeholders da galeria de momentos do site."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visualização dos Cards do Cardápio com Fotos Reais (Priority: P1)

Um visitante que acessa a página inicial (vindo do Instagram ou indicação) navega até a seção de cardápio para conhecer os tipos de drinks oferecidos pela equipe Drink dos Sonhos (`Caipivodka`, `Caipirinha`, `Coquetel de Frutas` e `Drinks Personalizados`) e visualiza fotografias atrativas e coerentes com cada bebida diretamente nos cards.

**Why this priority**: O apelo visual dos drinks é o principal fator de interesse e conversão para visitantes que chegam buscando serviço de bar para festas e eventos.

**Independent Test**: Pode ser testado de forma independente acessando a seção de cardápio da página inicial e verificando se os 4 cards exibem suas respectivas fotografias com enquadramento uniforme, selos legíveis e sem distorção em telas mobile e desktop.

**Acceptance Scenarios**:

1. **Given** que o visitante acessa a seção de cardápio, **When** os 4 cards de drinks são exibidos, **Then** cada card apresenta uma fotografia real correspondente ao tipo de drink (`Caipivodka`, `Caipirinha`, `Coquetel de Frutas` e `Drinks Personalizados`), mantendo o título, descrição e selo visíveis.
2. **Given** que o visitante visualiza os cards em dispositivos móveis ou desktop, **When** a página é carregada, **Then** todas as imagens mantêm proporção uniforme sem cortes bruscos, distorções ou deslocamento de layout.

---

### User Story 2 - Substituição dos Placeholders da Galeria de Momentos (Priority: P2)

Um visitante que explora a seção de galeria ("Momentos Drink dos Sonhos") visualiza fotografias reais representando cada categoria destacada (`Coquetéis de Frutas`, `Caipirinha & Caipivodka`, `Pool Party & Eventos` e `Drinks Personalizados`), em vez de ilustrações genéricas provisórias.

**Why this priority**: Substituir os placeholders provisórios por fotos reais transmite profissionalismo, confiança e reforça a atmosfera festiva do serviço antes do pedido de orçamento.

**Independent Test**: Pode ser testado acessando a seção de galeria na página inicial e confirmando que os 4 itens exibem fotografias reais alinhadas às respectivas legendas, sem nenhum placeholder ilustrativo antigo.

**Acceptance Scenarios**:

1. **Given** que o visitante rola até a seção de galeria, **When** os 4 cartões da galeria são renderizados, **Then** cada cartão exibe uma fotografia real correspondente à sua legenda (`Coquetéis de Frutas`, `Caipirinha & Caipivodka`, `Pool Party & Eventos` e `Drinks Personalizados`).
2. **Given** que o visitante passa o cursor ou interage com um item da galeria, **When** a imagem recebe foco visual, **Then** a transição de destaque ocorre suavemente mantendo a legenda legível.

---

### Edge Cases

- O que acontece se uma imagem demorar para carregar em conexão móvel lenta? O espaço reservado para a imagem mantém a proporção fixa para evitar saltos visuais na página durante o carregamento.
- O que acontece para usuários com leitores de tela? Todas as 8 fotografias possuem textos alternativos descritivos e coerentes com o drink ou momento exibido.
- Como garantir que as imagens não fiquem indisponíveis por falhas externas? As fotografias são armazenadas localmente junto ao projeto, eliminando dependência de servidores de terceiros em tempo de exibição.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A seção de cardápio DEVE exibir uma fotografia real em cada um dos 4 cards de drinks (`Caipivodka`, `Caipirinha`, `Coquetel de Frutas` e `Drinks Personalizados`).
- **FR-002**: A seção de galeria DEVE exibir 4 fotografias reais correspondentes às legendas `Coquetéis de Frutas`, `Caipirinha & Caipivodka`, `Pool Party & Eventos` e `Drinks Personalizados`, substituindo integralmente os placeholders provisórios.
- **FR-003**: Todas as fotografias adicionadas DEVEM ser armazenadas localmente no diretório dedicado de mídia do projeto com nomes semânticos para facilitar substituição futura por fotos próprias da equipe.
- **FR-004**: Cada fotografia DEVE possuir proporção visual consistente entre os cards da mesma grade e texto alternativo descritivo para acessibilidade.
- **FR-005**: As seções de equipe e pacotes de preços DEVEM permanecer inalteradas em sua estrutura atual de imagens.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos 4 cards do cardápio e 100% dos 4 itens da galeria exibem fotografias reais válidas ao carregar a página inicial, sem nenhum ícone ou ilustração placeholder remanescente na galeria.
- **SC-002**: Todas as 8 novas imagens carregam com sucesso (sem falhas de carregamento) e com proporção uniforme tanto em telas móveis quanto em desktop.
- **SC-003**: A página inicial mantém a identidade visual noturna/festiva e passa nas verificações automatizadas do projeto sem regressões.

## Assumptions

- As fotografias iniciais serão selecionadas a partir do acervo gratuito do Unsplash e baixadas localmente para uso seguro e confiável.
- O escopo desta entrega limita-se às seções de cardápio e galeria da página inicial; fotos oficiais futuras da equipe Fernanda e Zé Luis poderão substituir os arquivos locais diretamente mantendo os mesmos nomes.
