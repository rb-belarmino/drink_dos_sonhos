---

description: "Task list for adding Unsplash images to drink cards and gallery"
---

# Tasks: Imagens Reais do Cardápio e Galeria

**Input**: Design documents from `/specs/003-unsplash-drink-images/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)

## Phase 1: Setup (Media Assets from Unsplash)

- [x] T001 [P] [US1] Search and download 4 verified Unsplash drink photos (width ~800px, `.jpg`) to `public/images/drink-caipivodka.jpg`, `public/images/drink-caipirinha.jpg`, `public/images/drink-coquetel-frutas.jpg`, and `public/images/drink-personalizado.jpg`
- [x] T002 [P] [US2] Search and download 4 verified Unsplash event/cocktail photos (width ~800px, `.jpg`) to `public/images/galeria-1.jpg`, `public/images/galeria-2.jpg`, `public/images/galeria-3.jpg`, and `public/images/galeria-4.jpg`

---

## Phase 2: User Story 1 - Visualização dos Cards do Cardápio com Fotos Reais (Priority: P1)

**Goal**: Exibir fotografias reais nos 4 cards do cardápio de drinks mantendo legibilidade dos selos, ícones e responsividade.

**Independent Test**: Acessar `#cardapio` na página inicial em mobile e desktop e confirmar que os 4 cards exibem imagens válidas em `aspect-[4/3]` com `object-cover`.

- [x] T003 [US1] Update `DRINKS` data array and card layout in `src/components/landing/DrinksMenuSection.tsx` to render `imageSrc` and `imageAlt` with `aspect-[4/3]`, `object-cover`, `loading="lazy"`, and `decoding="async"`

---

## Phase 3: User Story 2 - Substituição dos Placeholders da Galeria de Momentos (Priority: P2)

**Goal**: Substituir os 4 placeholders SVG da galeria por fotografias reais do Unsplash.

**Independent Test**: Acessar a seção "Momentos Drink dos Sonhos" na página inicial e confirmar que as 4 imagens carregam com HTTP 200 e sem referências a `.svg` placeholders.

- [x] T004 [US2] Update `GALLERY_ITEMS` in `src/components/landing/GallerySection.tsx` to reference `/images/galeria-1.jpg` .. `/images/galeria-4.jpg` with `loading="lazy"` and `decoding="async"`
- [x] T005 [US2] Remove obsolete placeholder SVGs `public/images/galeria-1.svg`, `public/images/galeria-2.svg`, `public/images/galeria-3.svg`, and `public/images/galeria-4.svg`

---

## Phase 4: Polish & Verification

- [x] T006 Run `npm run lint`, `npm run build`, and `npm test` to ensure zero TypeScript, ESLint, or test regressions
- [x] T007 Verify rendered images visually in the browser (`http://localhost:3000`) across desktop and mobile viewports
