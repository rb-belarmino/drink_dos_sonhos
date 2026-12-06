# Quickstart Validation Guide: Painel Administrativo (`002-admin-panel-ui`)

## Pré-requisitos

- Dependências instaladas e banco SQLite inicializado (`prisma/dev.db`).
- Variáveis configuradas em `.env` (`DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`).

## Validação Automatizada

1. Executar os testes unitários e de regras de negócio:
   - `npm test`
   - Esperado: todos os testes passam, incluindo reversão de status (`commissionStatus` -> `PENDENTE`), filtro por `commissionStatus`, ordenação (`created_desc` / `event_asc`) e paginação de 20 itens.
2. Verificar tipagem e build de produção:
   - `npx tsc --noEmit`
   - `npm run build`
   - Esperado: saída com código `0` e zero erros.

## Validação Manual End-to-End

1. **Login (`/admin/login`)**:
   - Verificar exibição do logo Drink dos Sonhos, alternância de visibilidade da senha (ícone de olho) e mensagem clara ao informar senha incorreta.
2. **Responsividade Mobile (`375px`) vs. Desktop (`1280px`) em `/admin`**:
   - Em `375px`: confirmar visualização em cartões empilhados sem barra de rolagem horizontal na página.
   - Em `1280px`: confirmar tabela completa com cabeçalho alinhado.
3. **Filtros, Ordenação e Resumo**:
   - Filtrar por `Status = Fechado` e `Comissão = Pendente`; confirmar atualização dos cards de resumo com indicação `(filtrado)` e botão `Limpar filtros`.
   - Alternar ordenação entre `Mais recentes` e `Data do evento`.
4. **Atalho de 1 Clique, Modal e Reversão**:
   - Clicar no atalho `Marcar Pago` em um lead `Fechado` e confirmar feedback visual de sucesso e atualização dos cards.
   - Abrir o modal de edição, confirmar exibição das observações do cliente (`notes`), testar fechamento com `Esc` e testar reversão de `Fechado` para `Cancelado` verificando que a comissão zera e volta para `Pendente`.
5. **Paginação e CSV**:
   - Com mais de 20 leads, navegar entre páginas (`Anterior` / `Próxima`) e exportar CSV confirmando que todos os itens filtrados são baixados.
