# Tabela de Validades

Gerador de **tabela de validades** para itens abertos e/ou produzidos (cozinha, lanchonete,
restaurante). O usuário monta o catálogo de produtos, escolhe o que entra na tabela, personaliza
com logo, título e rodapé, acompanha uma pré-visualização ao vivo e exporta tudo em **PDF A4
retrato**.

- Tudo roda no navegador: **sem login, sem servidor, sem banco de dados**.
- Catálogo, título e rodapé ficam salvos no `localStorage` do próprio navegador.
- A pré-visualização é renderizada a partir do mesmo documento PDF que será exportado, então o
  que você vê é o que sai no arquivo.

## Stack

React 19 · TypeScript · Vite 8 · TanStack Start (file-based routing + SSR) · Tailwind CSS 4 ·
`@react-pdf/renderer` (PDF) · `pdfjs-dist` (pré-visualização em canvas) · `@dnd-kit` (reordenar
produtos) · shadcn/ui + Radix UI.

## Como rodar

Requer **Node.js 20+** e **npm**.

```sh
npm install
npm run dev
```

O servidor de desenvolvimento sobe em `http://localhost:8080` (porta padrão configurada pelo
plugin do TanStack Start; ajustada automaticamente se estiver ocupada).

## Scripts

| Comando            | O que faz                                              |
| ------------------ | ------------------------------------------------------ |
| `npm run dev`      | Servidor de desenvolvimento (Vite)                      |
| `npm run build`    | Build de produção (cliente + server SSR/Nitro)          |
| `npm run preview`  | Serve o build de produção gerado por `npm run build`    |
| `npm run lint`     | ESLint (com regra de formatação do Prettier)            |
| `npm run format`   | Prettier — reescreve os arquivos formatados              |
| `npm test`         | Testes unitários (Vitest + Testing Library)            |

## Estrutura principal

```
src/
  routes/index.tsx              página principal (editor: personalização + produtos)
  routes/__root.tsx             shell da aplicação (head, providers, 404, error boundary)
  components/ProdutoLista.tsx  lista de produtos com arrastar e soltar (@dnd-kit)
  components/ProdutoDialog.tsx  formulário de criação/edição de produto
  components/ValidadeCombobox.tsx  seletor de prazo de validade
  components/pdf/               documento PDF, geração do blob e pré-visualização
  lib/pdf-fonts.ts              registro da fonte Arimo usada no PDF
  hooks/useLocalStorage.ts      persistência validada no localStorage
  data/produtosPadrao.ts        catálogo padrão (39 produtos) e tipos
  styles.css                    design system global (Tailwind v4 + tokens)
```

Mais detalhes em [`RESUMO_PROJETO.md`](./RESUMO_PROJETO.md).
