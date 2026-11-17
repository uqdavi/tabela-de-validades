# Contexto do projeto

## O que é o app
- Editor web para montar uma tabela de validades de produtos refrigerados e congelados.
- Permite selecionar, editar, reordenar, filtrar e persistir itens do catálogo no navegador.
- Gera uma pré-visualização e exporta a tabela em PDF com logo, título e rodapé opcionais.

## Stack principal
- React 19.2.0 e React DOM 19.2.0.
- TanStack Start 1.168.60 e TanStack Router 1.170.41.
- Tailwind CSS 4.2.1 com Vite 8.1.5.
- dnd-kit: core 6.3.1, sortable 10.0.0 e utilities 3.2.2.
- @react-pdf/renderer 4.9.0.
- pdfjs-dist 6.5.438.
- Vitest 4.1.10.

## Árvore relevante de `src/`
- `src/router.tsx`: configuração do roteador TanStack.
- `src/routeTree.gen.ts`: árvore de rotas gerada pelo TanStack Router.
- `src/start.ts`: inicialização do cliente TanStack Start.
- `src/server.ts`: inicialização do servidor.
- `src/routes/__root.tsx`: documento raiz da aplicação.
- `src/routes/index.tsx`: editor, catálogo, personalização, pré-visualização e exportação.
- `src/styles.css`: estilos globais e design system do editor.
- `src/lib/utils.ts`: utilitário de composição de classes.
- `src/lib/produtos.ts`: normalização de nomes, duplicidade e reordenação.
- `src/lib/pdf-fonts.ts`: registra as fontes Arimo usadas pelo PDF.
- `src/lib/pdf-fonts.test.ts`: testes da configuração de fontes do PDF.
- `src/lib/lovable-error-reporting.ts`: reporte de erros ao Lovable.
- `src/lib/fontkit.d.ts`: tipos do fontkit usado pelo renderer de PDF.
- `src/lib/error-page.ts`: página de tratamento de erros.
- `src/lib/error-capture.ts`: captura global de erros.
- `src/lib/download.ts`: entrega do PDF no navegador.
- `src/hooks/useLocalStorage.ts`: estado persistido com fallback e validação.
- `src/data/produtosPadrao.ts`: modelo `Produto`, catálogo inicial e validação.
- `src/components/ProdutoLista.tsx`: lista, seleção e reordenação por dnd-kit.
- `src/components/ProdutoDialog.tsx`: diálogo de criação e edição de produto.
- `src/components/ValidadeCombobox.tsx`: seleção de opções de validade.
- `src/components/pdf/TabelaValidadesPDF.tsx`: documento puro usado no PDF.
- `src/components/pdf/PdfWorkspace.tsx`: gera o blob e coordena preview e download.
- `src/components/pdf/PdfPages.tsx`: rasteriza as páginas do blob com PDF.js.
- `src/components/ui/button.tsx`: botão reutilizável.
- `src/components/ui/checkbox.tsx`: caixa de seleção reutilizável.
- `src/components/ui/command.tsx`: primitivas de comando reutilizáveis.
- `src/components/ui/dialog.tsx`: diálogo reutilizável.
- `src/components/ui/input.tsx`: campo de entrada reutilizável.
- `src/components/ui/popover.tsx`: popover reutilizável.
- `src/components/ui/switch.tsx`: interruptor reutilizável.
- `src/components/ui/tabs.tsx`: abas reutilizáveis.
- `src/components/ui/textarea.tsx`: área de texto reutilizável.
- `src/test/setup.ts`: preparação do ambiente de testes.
- `src/test/produtos.test.ts`: testes dos utilitários de produtos.
- `src/test/catalogo.test.ts`: testes do catálogo padrão.
- `src/test/app-routing.test.tsx`: testes de roteamento e carregamento da aplicação.

## Modelo de dados e persistência
- `Produto`: `id: string`, `nome: string`, `refrigerado: string`, `congelado: string` e `selecionado: boolean`.
- `tv:produtos`: vetor de `Produto`, validado antes de ser aceito do `localStorage`.
- `tv:titulo`: objeto `{ texto: string; visivel: boolean }`.
- `tv:rodape`: texto do rodapé.

## Fluxo de estado até o PDF
- `src/routes/index.tsx` mantém produtos, título e rodapé via `useLocalStorage`; logo e estados de interface ficam em memória.
- A rota passa esses dados ao `PdfWorkspace`, carregado dinamicamente porque a renderização de PDF ocorre no navegador.
- `PdfWorkspace` aguarda 400 ms, monta `TabelaValidadesPDF` e gera um `Blob` com `@react-pdf/renderer`.
- O mesmo `Blob` alimenta a pré-visualização via PDF.js e a exportação; `TabelaValidadesPDF` filtra os selecionados preservando a ordem recebida.

## Regras do projeto
- A ordem do array de produtos é a ordem das linhas no PDF.
- As fontes completas do PDF são servidas por HTTP a partir de `public/fonts`.
- Não alterar o layout do PDF sem pedido explícito do usuário.
- Manter uma única fonte de verdade: o mesmo documento gera preview e exportação.
- Commits seguem Conventional Commits (`feat`, `fix`, `docs`, `refactor`), com escopo opcional e resumo curto em português.

## Comandos
- `npm run dev`: inicia o ambiente de desenvolvimento.
- `npm test`: executa a suíte Vitest uma vez.
- `npx tsc --noEmit`: verifica os tipos sem gerar arquivos.
- `npm run build`: gera o build de produção.
> Documentação longa em `docs/RESUMO_PROJETO.md`. NÃO leia por padrão; consulte só se a tarefa exigir.
