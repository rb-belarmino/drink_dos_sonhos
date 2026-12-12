# Implementation Plan: Imagens Reais do Cardápio e Galeria

**Branch**: `003-unsplash-drink-images` | **Date**: 2026-12-12 | **Spec**: [spec.md](file:///Users/rodrigobelarmino/Documents/DEV/drink_dos_sonhos/specs/003-unsplash-drink-images/spec.md)

**Input**: Feature specification from `/specs/003-unsplash-drink-images/spec.md`

## Summary

Adicionar fotografias reais selecionadas do Unsplash e armazenadas localmente em `public/images/` para os 4 cards do cardápio de drinks (`DrinksMenuSection.tsx`) e substituir os 4 placeholders SVG da galeria (`GallerySection.tsx`), garantindo carregamento rápido, proporção uniforme (`aspect-[4/3]`) sem CLS e textos alternativos descritivos.

## Technical Context

**Language/Version**: TypeScript 5.8.3 / React 19.1.0 / Next.js 15.3.3 (App Router)

**Primary Dependencies**: Next.js, Tailwind CSS 3.4, `lucide-react`

**Storage**: Arquivos estáticos locais em `public/images/*.jpg` (servidos via `images: { unoptimized: true }` em `next.config.ts`)

**Testing**: `vitest` (`npm test`), `npm run lint`, `npm run build` + verificação visual no navegador

**Target Platform**: Web (mobile-first e desktop)

**Project Type**: Web application (Next.js App Router)

**Performance Goals**: Zero layout shift (proporção fixa `aspect-[4/3]`), `loading="lazy"` e `decoding="async"` nas imagens abaixo da dobra, arquivos `.jpg` otimizados (~800px de largura)

**Constraints**: Manter a identidade visual noturna/festiva (`#0A0A0D`, `#14141C`, `#FF2E93`, `#F5B731`, `#84CC16`); não alterar `TeamServicesSection.tsx` nem `PricingSection.tsx`

**Scale/Scope**: 8 novas imagens em `public/images/`, remoção de 4 SVGs placeholder, alteração em 2 componentes (`DrinksMenuSection.tsx` e `GallerySection.tsx`)

## Constitution Check

- **I. Identidade Visual Fiel & Mobile-First**: PASS — O layout dos cards e da galeria mantém a paleta escura com acentos vibrantes e responsividade mobile-first.
- **II. Rastreabilidade Obrigatória Antes do WhatsApp**: PASS — Não altera o fluxo de orçamento nem de WhatsApp.
- **III. Comunicação Natural & Privacidade da Comissão**: PASS — Sem impacto.
- **IV. Precificação Transparente & Cálculo Exato de Comissão (5%)**: PASS — Sem impacto.
- **V. Testabilidade, Segurança & Substituição Fácil de Mídia**: PASS — As imagens ficam em `public/images/` com nomes semânticos (`drink-*.jpg` e `galeria-*.jpg`) para substituição direta por fotos oficiais da equipe.

## Project Structure

### Documentation (this feature)

```text
specs/003-unsplash-drink-images/
├── spec.md              # Especificação da feature (/speckit-specify)
├── plan.md              # Este arquivo (/speckit-plan)
├── tasks.md             # Lista de tarefas (/speckit-tasks)
└── checklists/
    └── requirements.md  # Checklist de qualidade da especificação
```

### Source Code (repository root)

```text
public/
└── images/
    ├── drink-caipivodka.jpg       # [NEW]
    ├── drink-caipirinha.jpg       # [NEW]
    ├── drink-coquetel-frutas.jpg  # [NEW]
    ├── drink-personalizado.jpg    # [NEW]
    ├── galeria-1.jpg              # [NEW]
    ├── galeria-2.jpg              # [NEW]
    ├── galeria-3.jpg              # [NEW]
    ├── galeria-4.jpg              # [NEW]
    └── galeria-[1..4].svg         # [DELETE]

src/
└── components/
    └── landing/
        ├── DrinksMenuSection.tsx  # [MODIFY]
        └── GallerySection.tsx     # [MODIFY]
```

**Structure Decision**: Estrutura única Next.js existente (`src/components/landing/` + `public/images/`), sem criação de novos diretórios ou dependências.
