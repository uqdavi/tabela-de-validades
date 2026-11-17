# RESUMO_PROJETO — Tabela de Validades

> Documento de referência gerado em 2026-11-16 e atualizado em 2026-11-16 (correção da fonte do
> PDF). Descreve o projeto **sem depender do código**: qualquer IA ou pessoa sem acesso ao
> repositório consegue entender o app, o fluxo de dados, a geração do PDF e o histórico do bug da
> fonte.
>
> A seção 10 preserva o **diagnóstico** do bug da fonte (causa raiz, evidência, outras
> possibilidades) e registra a **correção** aplicada. O PDF funciona localmente e no Lovable.

---

## 1. Visão geral

**Tabela de Validades** é um gerador de tabela de validade de alimentos para itens abertos e/ou
produzidos (cozinha, lanchonete, restaurante). O usuário:

1. marca/desmarca produtos de um catálogo padrão de **39 itens** (ou cria/edita/remove os próprios);
2. opcionalmente sobe a **logo da empresa** (PNG/JPG até 10 MB, convertida para data URL base64);
3. edita o **título** da tabela (com interruptor "Exibir título") e o **rodapé**;
4. reordena os produtos arrastando (desativado enquanto há busca ativa);
5. acompanha a **pré-visualização ao vivo** (A4 retrato) e clica em **Exportar PDF**.

Não há login, backend, banco de dados nem telemetria própria: **todo o estado vive no
`localStorage` do navegador**. A pré-visualização e o arquivo exportado são gerados a partir do
**mesmo documento React-PDF**, garantindo que o resultado impresso seja idêntico ao que aparece
na tela.

---

## 2. Stack e versões exatas

### 2.1 Runtime e gerenciador

| Item              | Valor                       |
| ----------------- | --------------------------- |
| Node.js           | `v24.15.0` (testado)        |
| Gerenciador       | **npm** (`package-lock.json` v3 — único lockfile no repo) |
| npm               | `12.0.1`                    |
| Tipo de módulo    | `"type": "module"` (ESM)     |
| Requer Node       | 20+ (recomendado pelo README) |

### 2.2 `package.json` (dependências)

```json
{
  "name": "tanstack_start_ts",
  "private": true,
  "sideEffects": false,
  "type": "module",
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "build:dev": "vite build --mode development",
    "preview": "vite preview",
    "lint": "eslint .",
    "format": "prettier --write .",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "overrides": {
    "rolldown": "1.2.1"
  },
  "dependencies": {
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "@fontsource-variable/manrope": "^5.3.0",
    "@radix-ui/react-checkbox": "^1.3.3",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-popover": "^1.1.15",
    "@radix-ui/react-slot": "^1.2.4",
    "@radix-ui/react-switch": "^1.2.6",
    "@radix-ui/react-tabs": "^1.1.13",
    "@react-pdf/renderer": "^4.9.0",
    "@tailwindcss/vite": "^4.2.1",
    "@tanstack/react-query": "^5.101.1",
    "@tanstack/react-router": "1.170.41",
    "@tanstack/react-start": "1.168.60",
    "@tanstack/router-plugin": "1.168.42",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.1.1",
    "lucide-react": "^0.575.0",
    "pdfjs-dist": "^6.5.438",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.5.0",
    "tailwindcss": "^4.2.1",
    "tw-animate-css": "^1.3.4",
    "vite-tsconfig-paths": "^6.0.2"
  },
  "devDependencies": {
    "@eslint/js": "^9.32.0",
    "@lovable.dev/vite-tanstack-config": "2.27.2",
    "@testing-library/jest-dom": "^6.6.0",
    "@types/node": "^22.16.5",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "@vitejs/plugin-react": "^5.2.0",
    "eslint": "^9.32.0",
    "eslint-config-prettier": "^10.1.1",
    "eslint-plugin-prettier": "^5.2.6",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.20",
    "globals": "^15.15.0",
    "jsdom": "^20.0.3",
    "nitro": "3.0.260603-beta",
    "prettier": "^3.7.3",
    "typescript": "^5.8.3",
    "typescript-eslint": "^8.56.1",
    "vite": "8.1.5",
    "vitest": "^4.1.10"
  }
}
```

### 2.3 Resumo por tecnologia

| Tecnologia | Versão | Papel |
| ---------- | ------- | ----- |
| React / React DOM | `^19.2.0` | UI |
| TypeScript | `^5.8.3` | tipos (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) |
| Vite | `8.1.5` | dev server e build |
| TanStack Start | `1.168.60` | framework SSR/router (`src/start.ts`, `src/server.ts`) |
| TanStack Router | `1.170.41` | roteamento por arquivo (`src/routes/`) |
| TanStack Router Plugin | `1.168.42` | plugin de geração de `routeTree.gen.ts` |
| TanStack Query | `^5.101.1` | `QueryClient` por requisição + `QueryClientProvider` |
| Tailwind CSS | `^4.2.1` (+ `@tailwindcss/vite`) | utility CSS; configuração dentro de `src/styles.css` (sem `tailwind.config.js`) |
| `@react-pdf/renderer` | `^4.9.0` | **geração do PDF** (renderizador based on pdfkit/fontkit) |
| `pdfjs-dist` | `^6.5.438` | renderização do PDF em `<canvas>` para a pré-visualização |
| `@dnd-kit/core` / `sortable` / `utilities` | `^6.3.1` / `^10.0.0` / `^3.2.2` | arrastar e soltar para reordenar produtos |
| `@fontsource-variable/manrope` | `^5.3.0` | fonte da **interface** (`@import` no CSS) |
| Arimo (TTF estático) | arquivos em `public/fonts/` | fonte do **PDF** — versionada no repositório, servida pelo app (seção 7) |
| Radix UI | checkbox, dialog, popover, slot, switch, tabs | primitivas acessíveis |
| shadcn/ui | `components.json` (style `new-york`) | componentes copiados para `src/components/ui/` |
| `cmdk` | `^1.1.1` | palette de comandos (usada no seletor de validade) |
| `sonner` | `^2.0.7` | toasts (`Toaster` + `toast`) |
| `lucide-react` | `^0.575.0` | ícones |
| `class-variance-authority` + `clsx` + `tailwind-merge` | — | `cn()` em `src/lib/utils.ts` |
| Vitest + jsdom + Testing Library | `^4.1.10` / `^20.0.3` / `^6.6.0` | testes |
| Nitro | `3.0.260603-beta` | bundle do servidor SSR (target Cloudflare Worker) |
| `@lovable.dev/vite-tanstack-config` | `2.27.2` | preset de Vite do Lovable (plugins, aliases, env, detecção de sandbox) |

> O app **não usa** `react-router-dom`, `@tanstack/react-query` para dados remotos (só o
> `QueryClient` de boilerplate), `zod`, `date-fns`, `recharts`, `vaul`, `react-day-picker`,
> `react-hook-form`, `embla-carousel-react`, `input-otp`, `react-resizable-panels` nem
> `@fontsource/arimo` — todos removidos na limpeza (seção 12).

---

## 3. Árvore de arquivos

### 3.1 `src/`

```
src/
├── components/
│   ├── ProdutoDialog.tsx             # diálogo de criação/edição de produto (nome + prazos)
│   ├── ProdutoLista.tsx              # lista reordenável de produtos (dnd-kit) + checkbox + busca
│   ├── ValidadeCombobox.tsx          # seletor de prazo de validade (popover + cmdk + texto livre)
│   ├── pdf/
│   │   ├── PdfWorkspace.tsx          # orquestra a pré-visualização: gera o blob e mostra PdfPages
│   │   ├── PdfPages.tsx              # renderiza o blob do PDF em <canvas> via pdfjs-dist → <img>
│   │   └── TabelaValidadesPDF.tsx    # documento React-PDF (A4 retrato) com logo, título, tabela e rodapé
│   └── ui/                           # componentes shadcn/ui vendorizados (só os usados permanecem)
│       ├── button.tsx                # botão com variantes (cva)
│       ├── checkbox.tsx              # checkbox Radix
│       ├── command.tsx               # primitivas cmdk (Command, CommandInput, CommandItem…)
│       ├── dialog.tsx                # modal Radix (Dialog, DialogContent, DialogFooter…)
│       ├── input.tsx                 # input de texto
│       ├── popover.tsx               # popover Radix
│       ├── switch.tsx                # switch Radix
│       ├── tabs.tsx                  # abas Radix
│       └── textarea.tsx              # textarea
├── data/
│   └── produtosPadrao.ts             # tipo Produto, catálogo padrão de 39 itens, validador e opções de prazo
├── hooks/
│   └── useLocalStorage.ts            # hook de persistência no localStorage com validação e fallback
├── lib/
│   ├── download.ts                   # entrega o blob: Web Share API em mobile, <a download> no desktop
│   ├── error-capture.ts              # wrapper de console.error que preserva stack/causa para o SSR
│   ├── error-page.ts                 # HTML da página de erro 500 (string)
│   ├── lovable-error-reporting.ts    # envio do erro da error boundary para a telemetria do Lovable
│   ├── pdf-fonts.ts                  # registra a família "Arimo" no @react-pdf/renderer (URLs em public/fonts)
│   ├── fontkit.d.ts                   # declarações de tipo mínimas do fontkit (não tem tipos no pacote)
│   └── utils.ts                      # helper cn() (clsx + tailwind-merge)
├── routes/
│   ├── __root.tsx                    # shell da app: <head>, providers, notFoundComponent, errorComponent
│   ├── index.tsx                     # ÚNICA página: o editor completo (personalização + produtos + preview)
│   └── README.md                     # convenções de roteamento por arquivo do TanStack Start
├── test/
│   ├── app-routing.test.tsx          # garante que "/" resolve para uma rota (não 404)
│   ├── catalogo.test.ts              # regras do catálogo padrão (39 itens, ordem, prazos, ids)
│   └── setup.ts                      # setup do Vitest (jest-dom, mocks de scrollTo/matchMedia)
├── router.tsx                        # cria o Router + QueryClient por requisição
├── routeTree.gen.ts                  # GERADO pelo TanStack Router — não editar
├── server.ts                         # entry do servidor (normaliza erros SSR catastróficos)
├── start.ts                          # instância do TanStack Start (middleware de erro + CSRF)
└── styles.css                        # design system global: tokens, @theme Tailwind v4, CSS do app
```

> `src/lib/pdf-fonts.test.ts` (ambiente `node`) valida que os TTF de `public/fonts` contêm todos
> os glifos usados no PDF — é o teste de regressão da fonte.

### 3.2 Raiz do repositório (arquivos relevantes)

```
.
├── AGENTS.md                         # instruções do projeto para agentes (bloco Lovable + memória)
├── components.json                   # configuração do shadcn CLI (style new-york, aliases @/*)
├── eslint.config.js                  # ESLint flat config (+ prettier como regra)
├── package.json / package-lock.json  # manifesto e único lockfile (npm)
├── public/
│   ├── favicon.ico                   # ícone referenciado no head() do __root.tsx
│   ├── robots.txt                    # regras de robots (estático)
│   └── fonts/                        # fonte do PDF servida pelo app (stateless)
│       ├── Arimo-Regular.ttf         # Arimo 400 (TTF estático completo, com ≤ – ° Ã Ç Ó Ê)
│       ├── Arimo-Bold.ttf            # Arimo 700 (TTF estático completo)
│       └── LICENSE-Arimo.txt         # licença da fonte (SIL Open Font License)
├── roadmap.md                        # checklist de produto (encoding corrompido — ver seção 11)
├── README.md                         # documentação curta: o que é, como rodar, scripts
├── tsconfig.json                     # TS config único (paths @/* → ./src/*)
├── vite.config.ts                    # preset do Lovable + redirect do entry do servidor
└── vitest.config.ts                  # config de testes (jsdom, alias @, setupFiles)
```

> `public/` é servido na raiz do app: `public/fonts/Arimo-Regular.ttf` responde em
> `/fonts/Arimo-Regular.ttf` tanto no dev server quanto no build de produção (Nitro copia
> `public/` para `.output/public/`).

> Não existe `index.html` neste projeto: o TanStack Start gera o shell HTML no servidor a partir
> de `src/routes/__root.tsx` (`shellComponent`).

---

## 4. Modelo de dados

### 4.1 Tipos TypeScript (copiados na íntegra)

`src/data/produtosPadrao.ts`:

```ts
export type Produto = { id: string; nome: string; refrigerado: string; congelado: string; selecionado: boolean };
export const tituloPadrao = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS';
const linhas: [string, string, string][] = [
  ['ARROZ BRANCO OU DE LEITE','3 dias','-'],
  ['CARNE DE CORDEIRO','5 dias','30 dias'],
  ['BAIÃO DE DOIS','2 dias','-'],
  ['BANANA TIPO COZIDA','3 dias','-'],
  ['BATATA DOCE COZIDA','3 dias','-'],
  ['BOBÓ DE CAMARÃO','1 dia','-'],
  ['BRÓCOLIS','3 dias','30 dias'],
  ['CAMARÃO','3 dias','30 dias'],
  ['DADINHO DE TAPIOCA','2 dias','-'],
  ['ESCONDIDINHO DE CARNE DE SOL','2 dias','-'],
  ['FARINHA DE MANDIOCA','Temperatura Ambiente','30 dias'],
  ["FAROFA D'ÁGUA, CROCANTE E CARIOCA",'2 dias','-'],
  ['FEIJÃO CAIPIRA','3 dias','-'],
  ['FEIJÃO VERDE OU PRETO OU CAIPIRA','3 dias','-'],
  ['FRANGO CROCANTE OU EMPANADO','5 dias','30 dias'],
  ['GELEIA DE MENTA','30 dias','-'],
  ['KETCHUP TRADICIONAL','7 dias','-'],
  ['LEGUMES COZIDOS','3 dias','30 dias'],
  ['MACAXEIRA EMPANADA','2 dias','-'],
  ['MACAXEIRA FRITA','3 dias','30 dias'],
  ['MACAXEIRA COZIDA','3 dias','-'],
  ['MIX DE GRÃOS','15 dias','-'],
  ['MOLHO BRANCO','5 dias','-'],
  ['MOLHO DE MOQUECA','2 dias','-'],
  ['MOLHO DE QUEIJO COALHO','2 dias','-'],
  ['MOLHO DE TOMATE OU TAMARINDO','7 dias','-'],
  ['MOQUEQUINHA DE PEIXE','2 dias','-'],
  ['PAÇOCA','15 dias','-'],
  ['PASTA DE ALHO','7 dias','-'],
  ['PASTEL DE CARNE E DE QUEIJO','3 dias','30 dias'],
  ['PIRÃO DE QUEIJO','2 dias','-'],
  ['PURÊ DE MACAXEIRA','3 dias','-'],
  ['QUEIJO COALHO, MANTEIGA OU MUSSARELA','5 dias','-'],
  ['QUEIJO PARMESÃO RALADO','7 dias','-'],
  ['RAPADURA','Temperatura Ambiente','30 dias'],
  ['SPAGHETTI OU PENNE','3 dias','-'],
  ['TORRADAS ASSADAS','5 dias','-'],
  ['TORTILHA DE OVO','2 dias','-'],
  ['VINAGRETE','2 dias','-'],
];

export function criarCatalogo(): Produto[] {
  return linhas.map(([nome, refrigerado, congelado]) => ({ id: crypto.randomUUID(), nome, refrigerado, congelado, selecionado: false }));
}
export function produtosValidos(value: unknown): value is Produto[] {
  return Array.isArray(value) && value.every(p => p && typeof p.id === 'string' && typeof p.nome === 'string' && typeof p.refrigerado === 'string' && typeof p.congelado === 'string' && typeof p.selecionado === 'boolean') && new Set(value.map(p => p.id)).size === value.length;
}
export const opcoesValidade = ['-', ...Array.from({length: 30}, (_, i) => `${i + 1} ${i === 0 ? 'dia' : 'dias'}`), 'Temperatura Ambiente'];
```

> Cada linha de `linhas` é `[nome, refrigerado, congelado]`. `criarCatalogo()` gera um **novo
> `crypto.randomUUID()`** por item a cada chamada — por isso "Restaurar catálogo padrão" troca
> todos os ids. `produtosValidos` é o type guard usado para validar o que vem do `localStorage`
> (inclusive rejeitando ids duplicados). `opcoesValidade` alimenta o `ValidadeCombobox`
> (`'-'`, `1 dia` … `30 dias`, `Temperatura Ambiente`).

`src/components/pdf/TabelaValidadesPDF.tsx`:

```ts
export type TabelaProps = { logo?: string | undefined; titulo?: string | undefined; produtos: Produto[]; rodape?: string | undefined };
```

`src/routes/index.tsx` (tipos e validadores locais):

```ts
type Titulo = { texto: string; visivel: boolean };
const tituloValido = (v: unknown): v is Titulo => typeof v === 'object' && v !== null && 'texto' in v && typeof v.texto === 'string' && 'visivel' in v && typeof v.visivel === 'boolean';
const stringValida = (v: unknown): v is string => typeof v === 'string';
```

`src/components/pdf/PdfWorkspace.tsx`:

```ts
type Props = TabelaProps & { onReady: (blob: Blob | undefined) => void };
```

### 4.2 Chaves do `localStorage`

| Chave        | Conteúdo                                                        | Tipo                  | Validador          | Padrão                                              |
| ------------ | --------------------------------------------------------------- | --------------------- | ------------------ | --------------------------------------------------- |
| `tv:produtos` | catálogo completo de produtos + flags `selecionado`              | `Produto[]`          | `produtosValidos`  | `criarCatalogo()` (39 itens, todos desmarcados)     |
| `tv:titulo`  | texto do título + visibilidade                                   | `{ texto, visivel }`  | `tituloValido`     | `{ texto: tituloPadrao, visivel: true }`            |
| `tv:rodape`  | texto do rodapé                                                  | `string`              | `stringValida`     | `''` (vazio)                                        |

A **logo não é persistida**: vive apenas em memória (`useState`), some ao recarregar a página.

O hook (`src/hooks/useLocalStorage.ts`) lê no `useEffect` (após a hidratação, evitando
diferença SSR/cliente), valida com o type guard fornecido e só então substitui o estado; em
seguida grava (`JSON.stringify`) em todo cambio, engolindo exceções de quota/mode privado.

---

## 5. Fluxo de estado

### 5.1 Onde os estados vivem

| Dado         | Hook / local                  | Tipo                         |
| ------------ | ----------------------------- | ---------------------------- |
| `produtos`   | `useLocalStorage('tv:produtos', criarCatalogo, produtosValidos)` | `Produto[]` |
| `titulo`     | `useLocalStorage('tv:titulo', () => ({ texto: tituloPadrao, visivel: true }), tituloValido)` | `{ texto, visivel }` |
| `rodape`     | `useLocalStorage('tv:rodape', () => '', stringValida)` | `string` |
| `logo`       | `useState<string>()` (memória) | `string \| undefined` (data URL base64) |
| `filtro`     | `useState('')`                 | `string` (busca, não persistido) |
| `edit`       | `useState<Produto \| null \| undefined>()` | `undefined` = fechado, `null` = novo, `Produto` = editar |
| `confirm`    | `useState<Produto \| 'reset' \| undefined>()` | diálogo de confirmação |
| `tab`        | `useState('configurar')`       | `'configurar' \| 'preview'` (mobile) |
| `blob`       | `useState<Blob>()`             | PDF gerado (habilita o botão Exportar) |

Todos esses estados vivem em `src/routes/index.tsx`, exceto `blob`/`error`/`mobileOpen`/`wide` que
vivem em `src/components/pdf/PdfWorkspace.tsx`.

### 5.2 Caminho até o PDF

```
produtos/titulo/rodape  ──props──▶  PdfWorkspace (lazy + ClientOnly + Suspense)
logo (data URL)         ──props──▶        │
                                           ▼
                          pdf(<TabelaValidadesPDF {...debounced} />).toBlob()
                                           │
                                           ▼
                             Blob  ──▶ PdfPages (pdfjs-dist → <canvas> → dataURL → <img>)
                                            │
                                           ▼
                            onReady(blob) ──▶ estado `blob` em index.tsx
                                           │
                                           ▼
                              botão "Exportar PDF" → deliverFile(blob, 'tabela-de-validades.pdf')
```

Propriedades passadas de `index.tsx` para `PdfWorkspace`:

```tsx
<PdfWorkspace
  produtos={produtos}
  titulo={titulo.visivel ? titulo.texto : undefined}
  rodape={rodape}
  logo={logo}
  onReady={onReady}
/>
```

Pontos importantes:

- `PdfWorkspace` é **carregado sob demanda** (`React.lazy`) e renderizado dentro de
  `<ClientOnly>` + `<Suspense>`: a geração de PDF é exclusivamente no navegador (o
  `@react-pdf/renderer` depende de canvas/DOM).
- Existe um **debounce de 400 ms**: cada mudança em `logo`, `titulo`, `produtos` ou `rodape`
  reinicia um timer que só então atualiza o objeto `debounced` usado para gerar o PDF.
- O título só chega ao PDF quando `titulo.visivel === true`; caso contrário vira `undefined` e o
  cabeçalho reserva menos espaço (`paddingTop: 134` em vez de `168`).
- Só produtos com `selecionado === true` entram no PDF (`produtos.filter(p => p.selecionado)`).

---

## 6. Componente do PDF (código completo)

### 6.1 `src/components/pdf/TabelaValidadesPDF.tsx`

> Não existe arquivo de estilos separado: o `StyleSheet` do React-PDF é criado **inline** no
> próprio componente (comentário no código: *"PDF colors are print-specific, independent of the
> editor theme"*).

```tsx
import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import '@/lib/pdf-fonts';
import type { Produto } from '@/data/produtosPadrao';
export type TabelaProps = { logo?: string | undefined; titulo?: string | undefined; produtos: Produto[]; rodape?: string | undefined };
// PDF colors are print-specific, independent of the editor theme.
const styles = StyleSheet.create({
  page: { paddingHorizontal: 40, paddingBottom: 40, fontFamily: 'Arimo', fontSize: 7.5, color: '#000000', backgroundColor: '#ffffff' },
  header: { position: 'absolute', top: 40, left: 40, right: 40 },
  logo: { height: 70, alignItems: 'center', justifyContent: 'center' },
  image: { width: 180, height: 70, objectFit: 'contain' },
  title: { height: 34, paddingVertical: 10, fontSize: 10.5, fontWeight: 700, textAlign: 'center' },
  columns: { height: 24, flexDirection: 'row', backgroundColor: '#f2f2f2', borderTopWidth: 0.75, borderLeftWidth: 0.75 },
  row: { flexDirection: 'row', minHeight: 18, borderLeftWidth: 0.75 },
  cell: { borderRightWidth: 0.75, borderBottomWidth: 0.75, paddingVertical: 2.5, paddingHorizontal: 4, justifyContent: 'center', width: '25%' },
  first: { width: '50%' },
  centered: { textAlign: 'center' },
  heading: { fontWeight: 700, fontSize: 8.5, textAlign: 'center' },
  footer: { marginTop: 10, fontWeight: 700, fontSize: 7.5 },
});
export function TabelaValidadesPDF({ logo, titulo, produtos, rodape }: TabelaProps) {
  return <Document title="Tabela de Validades" language="pt-BR"><Page size="A4" style={[styles.page, { paddingTop: titulo ? 168 : 134 }]}>
    <View fixed style={styles.header}>
      <View style={styles.logo}>{logo && <Image src={logo} style={styles.image} />}</View>
      {titulo && <Text style={styles.title}>{titulo.toUpperCase()}</Text>}
      <View style={styles.columns}>
        <View style={[styles.cell, styles.first]}><Text style={styles.heading}>Produtos</Text></View>
        <View style={styles.cell}><Text style={styles.heading}>Refrigerado (≤ 5 °C)</Text></View>
        <View style={styles.cell}><Text style={styles.heading}>Congelado (≤ –18 °C)</Text></View>
      </View>
    </View>
    {produtos.filter(p => p.selecionado).map(p => <View key={p.id} wrap={false} style={styles.row}>
      <View style={[styles.cell, styles.first]}><Text>{p.nome.toUpperCase()}</Text></View>
      <View style={styles.cell}><Text style={styles.centered}>{p.refrigerado}</Text></View>
      <View style={styles.cell}><Text style={styles.centered}>{p.congelado}</Text></View>
    </View>)}
    {rodape?.trim() && <Text wrap={false} style={styles.footer}>{rodape.toUpperCase()}</Text>}
  </Page></Document>;
}
```

> **Nota de fidelidade:** o bloco acima é cópia literal de `src/components/pdf/TabelaValidadesPDF.tsx`
> (38 linhas, sem alterações). As três células de cabeçalho são `<View>` que **contêm** um
> `<Text style={styles.heading}>` (`fontWeight: 700`, `fontSize: 8.5`, `textAlign: 'center'`), e a
> coluna "Produtos" usa `styles.first` (`width: '50%'`); as demais células usam `styles.cell`
> (`width: '25%'`). Os símbolos `≤` (U+2264) e `–` (U+2013, travessão) aparecem nos cabeçalhos das
> colunas.

Estrutura do PDF gerado:

- **Página**: A4 retrato, `paddingHorizontal: 40`, `paddingBottom: 40`, `paddingTop` de 168 (com
  título) ou 134 (sem título).
- **Cabeçalho** (`position: absolute`, `fixed`): logo (180×70, `objectFit: contain`) → título em
  maiúsculas → faixa de cabeçalho das colunas com fundo `#f2f2f2`.
- **Colunas**: Produtos (50 %) | Refrigerado (≤ 5 °C) (25 %) | Congelado (≤ –18 °C) (25 %).
- **Linhas**: uma por produto selecionado, `wrap={false}` (não quebra entre páginas), bordas de
  0,75 pt; nome do produto em maiúsculas.
- **Rodapé**: texto opcional em maiúsculas, `fontWeight: 700`, acima da margem de 10.

---

## 7. Registro de fontes

### 7.1 `src/lib/pdf-fonts.ts` (código completo)

```ts
import { Font } from '@react-pdf/renderer';

const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

Font.register({
  family: 'Arimo',
  fonts: [
    { src: `${base}fonts/Arimo-Regular.ttf`, fontWeight: 400 },
    { src: `${base}fonts/Arimo-Bold.ttf`, fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);
```

O arquivo é importado como **efeito colateral** pelo próprio documento (`import '@/lib/pdf-fonts';`
em `TabelaValidadesPDF.tsx`), de modo que a família `Arimo` está registrada antes do primeiro
desenho.

Pontos importantes:

- `import.meta.env.BASE_URL` é substituído pelo Vite em build (default `/`); o `/` final é
  normalizado para que a concatenação gere sempre uma URL absoluta válida
  (`/fonts/Arimo-Regular.ttf`).
- O módulo só é executado **no cliente**: `TabelaValidadesPDF.tsx` → `PdfWorkspace.tsx` →
  `React.lazy(() => import('@/components/pdf/PdfWorkspace'))`, tudo dentro de `<ClientOnly>` +
  `<Suspense>` em `src/routes/index.tsx`. O bundle SSR **não** contém este módulo.
- `import.meta.env.BASE_URL` é tipado por `vite/client`, que já está em `"types"` do
  `tsconfig.json` — nenhum ajuste extra é necessário.

### 7.2 De onde vêm os arquivos da fonte

Os dois TTF estão **versionados no repositório**, em `public/fonts/`:

| Arquivo | Origem | Tamanho | Glifos |
| --- | --- | --- | --- |
| `public/fonts/Arimo-Regular.ttf` | `@expo-google-fonts/arimo@0.4.3` → `400Regular/Arimo_400Regular.ttf` | 318 320 B | 3241 |
| `public/fonts/Arimo-Bold.ttf` | `@expo-google-fonts/arimo@0.4.3` → `700Bold/Arimo_700Bold.ttf` | 318 844 B | 3241 |
| `public/fonts/LICENSE-Arimo.txt` | `LICENSE_FONT` do mesmo pacote (SIL Open Font License) | 4 384 B | — |

O pacote `@expo-google-fonts/arimo` foi instalado **apenas** para extrair os arquivos e depois
desinstalado (`npm uninstall`): o projeto **não** depende mais dele.

Pontos importantes:

- A URL final é `<BASE_URL>fonts/Arimo-Regular.ttf` — um caminho **estático** servido pelo próprio
  app (`public/` é servido na raiz tanto no dev server quanto no build/Nitro). O
  `@react-pdf/font` (build de navegador) **sempre** faz `fetch(src)`, então a fonte precisa ser
  uma URL real e alcançável — um caminho de sistema de arquivos não funciona no navegador.
- **Não há `?url`, `?raw` nem import de `.ttf`/`.woff`/`.woff2` no código**: o `src` é uma string
  montada à mão com `BASE_URL`. O único `?url` do projeto é o do worker do pdf.js
  (`pdfjs-dist/build/pdf.worker.min.mjs?url`).
- A **fonte da interface** é separada e usa o mecanismo CSS do Tailwind v4:
  `src/styles.css` faz `@import "@fontsource-variable/manrope";` e define
  `--font-sans: 'Manrope Variable', sans-serif;` no bloco `@theme inline`.
- A fonte da interface **não** é a fonte do PDF: o PDF usa `fontFamily: 'Arimo'`.
- O `@fontsource/arimo` foi removido das dependências: seus subsets **não** servem ao PDF
  (ver 7.3).

### 7.3 Por que não usar o `@fontsource/arimo` (e o que ele continha)

O `@fontsource/arimo@5.3.0` traz **WOFF e WOFF2** (não TTF) para 7 conjuntos (*subsets*), 4 pesos
(400, 500, 600, 700) e 2 estilos (normal, italic) — 112 arquivos `.woff`/`.woff2` no total, com
nomes no formato `<subset>-<peso>-<estilo>.<ext>`:

```
arimo-cyrillic-400-italic.woff      arimo-cyrillic-400-italic.woff2
arimo-cyrillic-400-normal.woff      arimo-cyrillic-400-normal.woff2
arimo-cyrillic-500-italic.woff      arimo-cyrillic-500-italic.woff2
arimo-cyrillic-500-normal.woff      arimo-cyrillic-500-normal.woff2
arimo-cyrillic-600-italic.woff      arimo-cyrillic-600-italic.woff2
arimo-cyrillic-600-normal.woff      arimo-cyrillic-600-normal.woff2
arimo-cyrillic-700-italic.woff      arimo-cyrillic-700-italic.woff2
arimo-cyrillic-700-normal.woff      arimo-cyrillic-700-normal.woff2
arimo-cyrillic-ext-400-italic.woff  arimo-cyrillic-ext-400-italic.woff2
arimo-cyrillic-ext-400-normal.woff  arimo-cyrillic-ext-400-normal.woff2
arimo-cyrillic-ext-500-italic.woff  arimo-cyrillic-ext-500-italic.woff2
arimo-cyrillic-ext-500-normal.woff  arimo-cyrillic-ext-500-normal.woff2
arimo-cyrillic-ext-600-italic.woff  arimo-cyrillic-ext-600-italic.woff2
arimo-cyrillic-ext-600-normal.woff  arimo-cyrillic-ext-600-normal.woff2
arimo-cyrillic-ext-700-italic.woff  arimo-cyrillic-ext-700-italic.woff2
arimo-cyrillic-ext-700-normal.woff  arimo-cyrillic-ext-700-normal.woff2
arimo-greek-400-italic.woff         arimo-greek-400-italic.woff2
arimo-greek-400-normal.woff         arimo-greek-400-normal.woff2
arimo-greek-500-italic.woff         arimo-greek-500-italic.woff2
arimo-greek-500-normal.woff         arimo-greek-500-normal.woff2
arimo-greek-600-italic.woff         arimo-greek-600-italic.woff2
arimo-greek-600-normal.woff         arimo-greek-600-normal.woff2
arimo-greek-700-italic.woff         arimo-greek-700-italic.woff2
arimo-greek-700-normal.woff         arimo-greek-700-normal.woff2
arimo-greek-ext-400-italic.woff     arimo-greek-ext-400-italic.woff2
arimo-greek-ext-400-normal.woff     arimo-greek-ext-400-normal.woff2
arimo-greek-ext-500-italic.woff     arimo-greek-ext-500-italic.woff2
arimo-greek-ext-500-normal.woff     arimo-greek-ext-500-normal.woff2
arimo-greek-ext-600-italic.woff     arimo-greek-ext-600-italic.woff2
arimo-greek-ext-600-normal.woff     arimo-greek-ext-600-normal.woff2
arimo-greek-ext-700-italic.woff     arimo-greek-ext-700-italic.woff2
arimo-greek-ext-700-normal.woff     arimo-greek-ext-700-normal.woff2
arimo-hebrew-400-italic.woff        arimo-hebrew-400-italic.woff2
arimo-hebrew-400-normal.woff        arimo-hebrew-400-normal.woff2
arimo-hebrew-500-italic.woff        arimo-hebrew-500-italic.woff2
arimo-hebrew-500-normal.woff        arimo-hebrew-500-normal.woff2
arimo-hebrew-600-italic.woff        arimo-hebrew-600-italic.woff2
arimo-hebrew-600-normal.woff        arimo-hebrew-600-normal.woff2
arimo-hebrew-700-italic.woff        arimo-hebrew-700-italic.woff2
arimo-hebrew-700-normal.woff        arimo-hebrew-700-normal.woff2
arimo-latin-400-italic.woff         arimo-latin-400-italic.woff2
arimo-latin-400-normal.woff         arimo-latin-400-normal.woff2
arimo-latin-500-italic.woff         arimo-latin-500-italic.woff2
arimo-latin-500-normal.woff         arimo-latin-500-normal.woff2
arimo-latin-600-italic.woff         arimo-latin-600-italic.woff2
arimo-latin-600-normal.woff         arimo-latin-600-normal.woff2
arimo-latin-700-italic.woff         arimo-latin-700-italic.woff2
arimo-latin-700-normal.woff         arimo-latin-700-normal.woff2
arimo-latin-ext-400-italic.woff     arimo-latin-ext-400-italic.woff2
arimo-latin-ext-400-normal.woff     arimo-latin-ext-400-normal.woff2
arimo-latin-ext-500-italic.woff     arimo-latin-ext-500-italic.woff2
arimo-latin-ext-500-normal.woff     arimo-latin-ext-500-normal.woff2
arimo-latin-ext-600-italic.woff     arimo-latin-ext-600-italic.woff2
arimo-latin-ext-600-normal.woff     arimo-latin-ext-600-normal.woff2
arimo-latin-ext-700-italic.woff     arimo-latin-ext-700-italic.woff2
arimo-latin-ext-700-normal.woff     arimo-latin-ext-700-normal.woff2
arimo-vietnamese-400-italic.woff    arimo-vietnamese-400-italic.woff2
arimo-vietnamese-400-normal.woff    arimo-vietnamese-400-normal.woff2
arimo-vietnamese-500-italic.woff    arimo-vietnamese-500-italic.woff2
arimo-vietnamese-500-normal.woff    arimo-vietnamese-500-normal.woff2
arimo-vietnamese-600-italic.woff    arimo-vietnamese-600-italic.woff2
arimo-vietnamese-600-normal.woff    arimo-vietnamese-600-normal.woff2
arimo-vietnamese-700-italic.woff    arimo-vietnamese-700-italic.woff2
arimo-vietnamese-700-normal.woff    arimo-vietnamese-700-normal.woff2
```

Cobertura de glifos medida com `fontkit` (peso 400 normal):

| arquivo | nº de glifos | `≤` U+2264 | `–` U+2013 | `°` U+00B0 | `A` | `ç` |
| --- | --- | --- | --- | --- | --- | --- |
| `arimo-latin-400-normal.woff` | 242 | **não** | sim | sim | sim | sim |
| `arimo-latin-700-normal.woff` | 242 | **não** | sim | sim | sim | sim |
| `arimo-latin-ext-400-normal.woff` | 1365 | **não** | não | não | não | não |
| `arimo-vietnamese-400-normal.woff` | 158 | **não** | não | não | não | não |

**Nenhum subset do `@fontsource/arimo` contém o glifo `≤` (U+2264).** Usá-los faria o PDF ser
gerado **sem erro**, mas os cabeçalhos *"Refrigerado (≤ 5 °C)"* e *"Congelado (≤ –18 °C)"* ficariam
com o glifo `.notdef` — uma falha silenciosa de conteúdo. Por isso a fonte do PDF é o **TTF
estático completo** em `public/fonts/`.

Cobertura de glifos dos TTF adotados (medida com `fontkit`):

| arquivo | nº de glifos | `≤` | `–` | `°` | `Ã` | `Ç` | `Ó` | `Ê` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `public/fonts/Arimo-Regular.ttf` | 3241 | sim | sim | sim | sim | sim | sim | sim |
| `public/fonts/Arimo-Bold.ttf` | 3241 | sim | sim | sim | sim | sim | sim | sim |

Esse conjunto é garantido pelo teste de regressão `src/lib/pdf-fonts.test.ts`.

Formatos suportados pelo `@react-pdf/renderer` 4.x (via `fontkit`): TTF, WOFF e WOFF2.

---

## 8. Uso do PDF na interface

### 8.1 `src/components/pdf/PdfWorkspace.tsx` (arquivo completo)

```tsx
import { useEffect, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { Download, LoaderCircle, Maximize2, FileText, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { TabelaValidadesPDF, type TabelaProps } from './TabelaValidadesPDF';
import { deliverFile } from '@/lib/download';
import { PdfPages } from './PdfPages';
type Props = TabelaProps & { onReady: (blob: Blob | undefined) => void };
export default function PdfWorkspace({ onReady, ...props }: Props) {
  const [debounced, setDebounced] = useState(props);
  const [blob, setBlob] = useState<Blob>();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [error, setError] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => { onReady(undefined); setBlob(undefined); const timer = setTimeout(() => setDebounced(props), 400); return () => clearTimeout(timer); }, [props.logo, props.titulo, props.produtos, props.rodape]);
  useEffect(() => {
    let active = true;
    setError(false);
    pdf(<TabelaValidadesPDF {...debounced}/>).toBlob().then(result => { if (active) { setBlob(result); onReady(result); } }).catch((err) => { console.error('[PDF] falha ao gerar:', err); if (active) { setError(true); toast.error('Não foi possível gerar o PDF. Confira os dados e tente novamente.'); } });
    return () => { active = false; };
  }, [debounced]);
  const count = props.produtos.filter(p => p.selecionado).length;
  function abrirNoLeitor() {
    if (!blob || count === 0) return;
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  return <section className={`preview-pane ${wide ? 'preview-expanded' : ''}`}>
    <div className="preview-toolbar"><div className="flex items-center gap-2"><Eye className="size-4 text-muted-foreground"/><h2>Pré-visualização</h2><span className="live-badge"><span/>Ao vivo</span></div><Button variant="ghost" size="icon" title={wide ? 'Fechar tela ampliada' : 'Ampliar pré-visualização'} aria-label={wide ? 'Fechar tela ampliada' : 'Ampliar pré-visualização'} onClick={() => setWide(!wide)}><Maximize2/></Button></div>
    <div className="preview-meta"><span><FileText className="size-3.5"/>A4 · Retrato</span><span>{count} {count === 1 ? 'produto' : 'produtos'}</span></div>
    <div className="preview-stage">
      <div className="mobile-preview-button"><Button variant="outline" onClick={() => setMobileOpen(true)}><Eye/>Ver pré-visualização</Button></div>
      <div className={`pdf-viewer ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Pré-visualização da tabela de validades"><PdfPages blob={blob}/></div>
      <Button variant="ghost" size="sm" className="open-pdf-button" aria-label="Abrir no leitor de PDF" disabled={!blob || count === 0} onClick={abrirNoLeitor}>Abrir no leitor de PDF</Button>
      {!count && <div className="paper-empty"><div className="empty-table-icon"><FileText/></div><h3>Sua tabela começa aqui</h3><p>Selecione os produtos que vão<br/>fazer parte da tabela.</p><div className="empty-lines"><span/><span/><span/><span/></div></div>}
      {error && <div className="preview-error">Não foi possível gerar a pré-visualização.</div>}
    </div>
    <div className="preview-bottom"><span className="flex items-center gap-2">{!blob ? <LoaderCircle className="size-3.5 animate-spin"/> : <span className="status-dot"/>}{blob ? 'Pré-visualização atualizada' : 'Atualizando pré-visualização…'}</span><Button variant="ghost" size="icon" title="Baixar PDF" aria-label="Baixar PDF" disabled={!count || !blob} onClick={() => { if (blob) void deliverFile(blob, 'tabela-de-validades.pdf'); }}><Download/></Button></div>
  </section>;
}
```

O `catch` agora **recebe o erro e o registra no console** (`console.error('[PDF] falha ao gerar:', err)`)
**antes** de marcar o estado de erro e disparar o toast. Isso transformou um diagnóstico
"cego" em um erro visível.

### 8.2 `src/components/pdf/PdfPages.tsx` (arquivo completo)

```tsx
import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
function cancelamentoEsperado(error: unknown): boolean {
  const nome = typeof error === 'object' && error !== null && 'name' in error && typeof error.name === 'string' ? error.name : '';
  const mensagem = typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' ? error.message : String(error);
  return nome === 'AbortError' || nome === 'RenderingCancelledException' || mensagem.includes('Loading aborted');
}
export function PdfPages({ blob }: { blob: Blob | undefined }) {
  const [pages, setPages] = useState<string[]>([]);
  const generation = useRef(0);
  useEffect(() => {
    if (!blob) return;
    const id = ++generation.current;
    let loading: ReturnType<typeof pdfjs.getDocument> | undefined;
    async function render() {
      if (!blob) return;
      loading = pdfjs.getDocument({ data: await blob.arrayBuffer() });
      const document = await loading.promise;
      const images: string[] = [];
      for (let i = 1; i <= document.numPages; i++) {
        const page = await document.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = window.document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        images.push(canvas.toDataURL('image/png'));
      }
      if (id === generation.current) setPages(images);
    }
    void render().catch((err) => { if (!cancelamentoEsperado(err)) console.error('[PDF] falha ao rasterizar a pré-visualização:', err); });
    return () => { generation.current++; if (loading) void loading.destroy(); };
  }, [blob]);
  return <div className="pdf-pages">{pages.map((src, i) => <img key={i} src={src} alt={`Página ${i + 1} da tabela de validades`}/>)}</div>;
}
```

Observações:

- O `pdf.worker.min.mjs` é importado com **`?url`** (único uso de `?url` no projeto) e apontado
  para `pdfjs.GlobalWorkerOptions.workerSrc`.
- `page.render({ canvas, viewport })` usa a API do pdf.js v6 (o parâmetro `canvas` substituiu
  `canvasContext` a partir do v5) — a assinatura está correta para `pdfjs-dist@6.5.438`.
- Erros reais de renderização são **registrados no console**
  (`console.error('[PDF] falha ao rasterizar a pré-visualização:', err)`). Cancelamentos
  esperados do pdf.js são ignorados: quando o `blob` muda durante uma renderização, o
  `cleanup` chama `loading.destroy()` e a promise em voo pode ser rejeitada com
  `Error: Loading aborted` ou `RenderingCancelledException`. Esses casos são benignos porque o
  pdf.js renderiza a versão nova; falhas reais continuam visíveis no console.

### 8.3 Botão "Exportar PDF" em `src/routes/index.tsx`

```tsx
const [blob, setBlob] = useState<Blob>();
const onReady = useCallback((value: Blob | undefined) => setBlob(value), []);
...
<Button size="lg" disabled={!count || !blob} onClick={() => { if (blob) { void deliverFile(blob, 'tabela-de-validades.pdf'); toast.success('Seu PDF está pronto.'); } }}><Download/>Exportar PDF</Button>
```

O botão fica **desabilitado** (`!blob`) enquanto o PDF não é gerado — logo, quando o bug ocorre,
o usuário não consegue exportar por esse caminho; o botão de download dentro do painel de
pré-visualização (`PdfWorkspace`) tem a mesma condição (`disabled={!count || !blob}`).

### 8.4 Entrega do arquivo — `src/lib/download.ts`

```ts
export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if ((error as DOMException).name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
```

### 8.5 Resumo das APIs de PDF usadas

| API | Onde | Para quê |
| --- | --- | --- |
| `pdf(<Doc/>).toBlob()` | `PdfWorkspace.tsx` | gera o PDF em memória (pré-visualização + export) |
| `pdfjs.getDocument` + `page.render({canvas, viewport})` | `PdfPages.tsx` | desenha cada página em canvas → PNG data URL |
| `BlobProvider` / `PDFDownloadLink` | **não usados** | — |
| `usePDF` | **não usado** | — |

---

## 9. Configuração do Vite

### 9.1 `vite.config.ts`

```ts
// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
```

Observações:

- **Não existe `vite.config.ts` "próprio"**: tudo vem do preset `@lovable.dev/vite-tanstack-config`.
  O preset já registra `@tailwindcss/vite`, `vite-tsconfig-paths`, `@vitejs/plugin-react`, TanStack
  Start, devtools e Nitro.
- O alias `@/*` → `./src/*` vem do `tsconfig.json` (e é resolvido nativamente pelo Vite 8 — o
  dev server avisa que o plugin `vite-tsconfig-paths` é redundante).
- O dev server sobe em **`http://localhost:8080`** (detecção de sandbox do preset).
- O build gera `.output/` (cliente + `server/` + `wrangler.json` + `nitro.json`) — target
  **Cloudflare Worker**.

### 9.2 `tsconfig.json` (relevante para imports de assets)

```json
{
  "include": [
    "src/**/*.ts",
    "src/**/*.tsx",
    "vite.config.ts",
    "vitest.config.ts",
    "eslint.config.js"
  ],
  "compilerOptions": {
    "target": "ES2022",
    "jsx": "react-jsx",
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client", "vitest/globals"],

    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": false,
    "noEmit": true,

    "skipLibCheck": true,
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true,
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noPropertyAccessFromIndexSignature": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedSideEffectImports": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

Pontos que importam para assets:

- `"types": ["vite/client"]` habilita os módulos `*.css?url`, `*.woff?url`, `*.json` com tipos de
  asset do Vite, e tipa `import.meta.env.BASE_URL` (usado em `src/lib/pdf-fonts.ts`).
- `resolveJsonModule` **não** está listado, mas `moduleResolution: "Bundler"` já habilita o
  import de JSON.
- `paths: { "@/*": ["./src/*"] }` — mesmo alias do Vite.
- `strict` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` explicam os `?.` e `?? ''`
  defensivos no código (por exemplo `confirm?.nome ?? ''`).
- `src/lib/fontkit.d.ts` declara o módulo `fontkit` (que não traz tipos) para o teste de
  regressão da fonte.

### 9.3 `vitest.config.ts`

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

---

## 10. Bug da fonte do PDF: diagnóstico e correção

> **Status: CORRIGIDO** (2026-11-16). Esta seção preserva o diagnóstico original e descreve a
> correção aplicada.

### 10.1 Sintoma (estado anterior à correção)

Rodando `npm install && npm run dev` localmente (Node v24.15.0, npm 12.0.1):

- a **pré-visualização do PDF ficava em branco** (aparecia o bloco `.preview-error` com o texto
  *"Não foi possível gerar a pré-visualização."*);
- o toast **`"Não foi possível gerar o PDF. Confira os dados e tente novamente."`** era disparado
  pelo `catch` de `PdfWorkspace.tsx`;
- o botão **"Exportar PDF"** permanecia desabilitado (porque `blob` nunca era preenchido);
- **no ambiente do Lovable funcionava** (o caminho `/__l5e/assets-v1/...` é servido lá).

Captura de tela (Chrome headless, `http://localhost:8080/`) confirmada em 2026-11-16: o painel
de pré-visualização mostrava o estado de erro e nenhum produto aparecia.

### 10.2 O `catch` que dispara o toast e o erro real capturado

**Local do `catch`** — `src/components/pdf/PdfWorkspace.tsx`, linha 20 (antes da limpeza; linha 46
no bundle do Vite):

```tsx
pdf(<TabelaValidadesPDF {...debounced}/>).toBlob().then(result => { ... }).catch(() => { if (active) { setError(true); toast.error('Não foi possível gerar o PDF. Confira os dados e tente novamente.'); } });
```

O `catch` **não tinha parâmetro** e **não logava nada** — o erro real era descartado.

**Procedimento executado (somente leitura, já revertido):**

1. foi inserido **temporariamente** `console.error(err)` no `catch`;
2. o app foi carregado no Chrome headless (`--enable-logging=stderr`) contra o dev server local;
3. a mensagem e o stack exatos foram anotados abaixo;
4. o `console.error` temporário foi **removido** — o arquivo voltou ao estado do commit
   (`git diff` limpo para `src/components/pdf/PdfWorkspace.tsx`).

**Erro real capturado (mensagem exata):**

```
Error: Failed to fetch font from /__l5e/assets-v1/0971099d-37a3-4cd4-9b84-75fc611a6763/arimo-full-400.woff: 404
```

Fontes no console (Chrome headless):

```
[INFO:CONSOLE:46]  "Error: Failed to fetch font from /__l5e/assets-v1/0971099d-37a3-4cd4-9b84-75fc611a6763/arimo-full-400.woff: 404 ",
                 source: http://localhost:8080/src/components/pdf/PdfWorkspace.tsx (46)
[INFO:CONSOLE:76721] "Error: Failed to fetch font from /__l5e/assets-v1/0971099d-37a3-4cd4-9b84-75fc611a6763/arimo-full-400.woff: 404 ",
                 source: http://localhost:8080/node_modules/.vite/deps/@react-pdf_renderer.js?v=9c3ba2af (76721)
```

A mensagem repete-se várias vezes (o leitor nativo anterior também montava o mesmo documento e falhava
igual; o `pdf()` do `PdfWorkspace` é chamado de novo a cada mudança de props).

**Stack trace** (obtido no teste isolado em Node com o mesmo caminho de código — seção 10.3,
caso B; a build do navegador usa `node_modules/@react-pdf/font/lib/index.browser.js`):

```
Error: Failed to fetch font from http://localhost:8080/__l5e/assets-v1/0971099d-37a3-4cd4-9b84-75fc611a6763/arimo-full-400.woff: 404
    at fetchFont (node_modules/@react-pdf/font/lib/index.js:221:15)
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async FontSource._load (node_modules/@react-pdf/font/lib/index.js:267:28)
```

### 10.3 Teste isolado do `Font.register` (script Node descartável)

Foi criado e **removido** um script temporário (`tmp-pdf-check.mjs`, na raiz) que reproduz o
registro de fontes e a renderização fora do app. Resultados:

| Caso | `src` usado | Resultado |
| --- | --- | --- |
| **A)** exatamente como no código (caminho relativo `/__l5e/...`) | `/__l5e/assets-v1/.../arimo-full-400.woff` | **ERRO** — `ENOENT: no such file or directory, open 'C:\__l5e\assets-v1\...\arimo-full-400.woff'` (no build Node, caminho relativo não é URL → o `fontkit` tenta abrir como arquivo) |
| **B)** URL absoluta contra o dev server local (equivalente ao navegador) | `http://localhost:8080/__l5e/assets-v1/.../arimo-full-400.woff` | **ERRO** — `Failed to fetch font from http://localhost:8080/__l5e/assets-v1/...: 404` (idêntico ao erro do app) |
| **C)** arquivo de fonte local do `@fontsource/arimo` | `./node_modules/@fontsource/arimo/files/arimo-latin-400-normal.woff` (+700) | **OK** — PDF gerado com sucesso (4890 bytes) |

Conclusão: **`Font.register` funciona; o que falha é o `src` configurado.** O
`/__l5e/assets-v1/...` responde **404** no dev server local (confirmado também por
`Invoke-WebRequest`: `STATUS=404`).

Por que funciona no Lovable e falha localmente:

- o `@react-pdf/font` **build de navegador** (`lib/index.browser.js`) sempre faz `fetch(src)` para
  fontes que não sejam data URL nem fonte padrão; um `src` **relativo** é resolvido contra a
  origem da página;
- no ambiente do Lovable, `/__l5e/assets-v1/...` é servido pelo CDN de assets do Lovable;
- localmente esse prefixo não existe → 404 → `fetchFont` lança → `pdf().toBlob()` rejeita →
  `catch` engolido → toast de erro.

Detalhe de compatibilidade importante (build Node vs. build navegador de `@react-pdf/font`):

| build | comportamento de `src` |
| --- | --- |
| `lib/index.js` (Node) | `isUrl(src)` → `fetch`; senão → `fontkit.open(src)` (**caminho de arquivo local funciona**) |
| `lib/index.browser.js` (navegador) | **sempre** `fetch(src)` para qualquer `src` que não seja data URL (**caminho de arquivo local NÃO funciona no navegador**) |

### 10.4 Outras possíveis causas identificadas

1. **Causa raiz (confirmada e corrigida):** `src/lib/pdf-fonts.ts` registrava a fonte com a URL de
   asset do Lovable (`/__l5e/assets-v1/...`), que só existe na infraestrutura do Lovable.
   Localmente → 404 → `Failed to fetch font from ...: 404` → `pdf().toBlob()` rejeita.
2. **Restrição do build de navegador:** mesmo trocando por `import src from '...ttf?url'`, o build
   de navegador do `@react-pdf/font` **não** aceita caminho de arquivo — é necessário uma **URL
   absoluta** servida pelo próprio app, o que exige que os arquivos existam fisicamente no
   repositório (foi o que a correção fez: `public/fonts/`).
3. **Glifo `≤` (U+2264) ausente em todos os subsets do `@fontsource/arimo`** (verificado com
   `fontkit`): trocar pela fonte do fontsource faria o PDF **gerar sem erro**, mas os cabeçalhos
   *"Refrigerado (≤ 5 °C)"* e *"Congelado (≤ –18 °C)"* ficariam com o glifo `.notdef`
   (caixinha/ausente) — falha silenciosa de conteúdo, diferente de uma exceção.
4. **`≤` também não está no subset `latin-ext`** do fontsource (1365 glifos, mas sem `A`, `ç`,
   `°`, `–` e `≤` — os caracteres "comuns" ficam no subset `latin`).
5. **O leitor nativo dentro de `<details>`** montava uma **segunda** instância do documento e
   falhava da mesma forma; como ficava dentro de um `<details>` fechado, ele podia nem aparecer,
   mas gerava as repetições do erro no console. A observação feita é apenas o comportamento, e
   ele não fazia parte da correção.
6. **Erros engolidos em dois pontos:** o `catch` do `pdf().toBlob()` (sem parâmetro) e o
   `.catch(() => {})` de `PdfPages.tsx`. Um segundo bug de renderização (pdf.js) deixaria a
   pré-visualização em branco **sem** toast, indistinguível do bug atual pela UI.
   **Corrigido:** os dois pontos agora registram o erro no console (seção 8).
7. **`debounced` e o efeito de `PdfWorkspace`:** o primeiro `useEffect` depende de
   `[props.logo, props.titulo, props.produtos, props.rodape]` e o segundo de `[debounced]`; o
   ESLint já reporta `react-hooks/exhaustive-deps` para `onReady` e `props` (avisos, não erros).
   Não é a causa do erro, mas torna a regeneração do PDF mais frequente do que o necessário
   (cada mudança reexecuta `pdf()` e, portanto, **re-busca as fontes**).
8. **`logo` como data URL:** o `FileReader.readAsDataURL` gera `data:image/png;base64,...`, que o
   `@react-pdf` aceita. Não era a causa (sem logo o erro continuava) e, **após a correção, foi
   verificado que a logo é renderizada normalmente** nas páginas do PDF.
9. **Ausência de `StrictMode`:** não há `StrictMode` no código nem no preset → não há duplo render
   por StrictMode.
10. **`crypto.randomUUID()`** é usado em `criarCatalogo()` e no `ProdutoDialog`; exige contexto
    seguro (HTTPS ou `localhost`) — em `http://<IP-da-rede>` o navegador pode negar e a exceção
    apareceria como erro em branco, não como o toast de PDF.
11. **`Font.registerHyphenationCallback(word => [word])`** desativa a hifenização automática;
    inofensivo, mas registra o callback globalmente na store de fontes.

### 10.5 Correção aplicada (2026-11-16)

O que mudou, em quatro passos (commits `20c3586`, `a6fad98`, `d201eb3`, `1a244a5`, `ad8b108`):

1. **Os TTF passaram a morar no repositório.** `public/fonts/Arimo-Regular.ttf` (400),
   `public/fonts/Arimo-Bold.ttf` (700) e `public/fonts/LICENSE-Arimo.txt`, extraídos do pacote
   `@expo-google-fonts/arimo@0.4.3` (instalado só para extrair e depois desinstalado).
   Cobertura de glifos verificada com `fontkit`: `≤ – ° Ã Ç Ó Ê` presentes em ambos.
2. **`src/lib/pdf-fonts.ts` passou a registrar URLs servidas pelo app:**

   ```ts
   const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
   Font.register({ family: 'Arimo', fonts: [ { src: `${base}fonts/Arimo-Regular.ttf`, fontWeight: 400 }, { src: `${base}fonts/Arimo-Bold.ttf`, fontWeight: 700 } ] });
   ```

3. **Restos da fonte antiga removidos:** `src/assets/arimo-400.asset.json`,
   `src/assets/arimo-700.asset.json` (e a pasta `src/assets/`) e a dependência
   `@fontsource/arimo`.
4. **Erros deixou de ser engolidos:** `console.error('[PDF] falha ao gerar:', err)` em
   `PdfWorkspace.tsx` e `console.error('[PDF] falha ao rasterizar a pré-visualização:', err)` em
   `PdfPages.tsx`.

Verificação ponta a ponta (detalhes na seção 12.7):

- `http://localhost:8080/fonts/Arimo-Regular.ttf` → **200** (`font/ttf`, 318 320 B);
  `.../Arimo-Bold.ttf` → **200** (`font/ttf`, 318 844 B);
- com os 39 produtos marcados, logo e rodapé preenchidos: pré-visualização renderizada
  (2 páginas), **sem** `.preview-error`, **sem** toast de erro, botão "Exportar PDF"
  **habilitado**, **nenhum** `console.error` de `[PDF]` em regime permanente;
- PDF exportado: **2 páginas**, `"Refrigerado (≤ 5 °C)"` e `"Congelado (≤ –18 °C)"` presentes e
  corretos em **ambas** as páginas (sem `.notdef`), título e logo repetidos em todas as páginas,
  rodapé aparecendo **uma única vez**, no final da última página.

---

## 11. Pontos de atenção e dúvidas

### 11.1 Fragilidade / duplicidades

- **Fonte do PDF agora é auto-contida.** Os TTF do Arimo estão versionados em `public/fonts/`
  (com a licença da fonte). Antes eles só existiam como metadados apontando para o CDN do
  Lovable — o projeto não funcionava fora dele.
- **Pré-visualização renderizada uma única vez:** `PdfPages` (pdf.js → canvas → PNG) é o
  mecanismo usado porque readers embutidos podem aparecer em branco em mobile/navegadores
  headless. O leitor nativo anterior era uma **dependência de runtime desnecessária** que
  **recarregava o documento e as fontes** (e, portanto, duplicava o erro).
- **Duplicação de estado no `PdfWorkspace`:** `blob` existe no `PdfWorkspace` e também em
  `index.tsx` (via `onReady`), com o botão "Exportar PDF" na página depending do segundo.
- **`@fontsource/arimo` foi removido** das dependências: seus subsets não têm o glifo `≤` e não
  são usados pelo PDF (que usa os TTF de `public/fonts/`).
- **`@tanstack/react-query` é usado só para o boilerplate** (`QueryClientProvider` + `QueryClient`
  por requisição) — não há nenhuma query remota. O TanStack Router exige o `queryClient` no
  contexto da rota, então não dá para removê-lo sem mexer no `createRootRouteWithContext`.
- **`@tanstack/router-plugin`** está em `dependencies` mas não é importado: é uma dependência
  direta (e pinada) do `@tanstack/start-plugin-core`. **Mantido por dúvida.**
- **Exportações não usadas nos componentes shadcn vendorizados** (`CommandDialog`,
  `CommandSeparator`, `CommandShortcut`, `DialogTrigger`, `DialogClose`, `DialogPortal`,
  `DialogOverlay`, `PopoverAnchor`, `TabsContent`, `buttonVariants`, `ButtonProps`): são API de
  biblioteca; removê-los quebraria a re-sincronização com o `shadcn` CLI. **Mantidos por decisão.**
- **`src/lib/error-capture.ts`** substitui `console.error` globalmente (para preservar stack e
  `cause` no SSR). É importado por `src/server.ts`, então afeta **apenas o servidor** — no
  navegador o `console.error` não é sobrescrito (por isso o stack não apareceu completo no log do
  Chrome headless).
- **`src/lib/lovable-error-reporting.ts`** é código de telemetria do Lovable, ainda ativo no
  `errorComponent` do `__root.tsx`. Fora do Lovable, `window.__lovableEvents` simplesmente não
  existe e a chamada é no-op. **Mantido.**
- **Duas fontes de tratamento de erro SSR:** `src/start.ts` (middleware `errorMiddleware`) e
  `src/server.ts` (entry do servidor). É proposital (o h3 engole exceções em 500 JSON), mas é
  um mecanismo redundante de manutenção.
- **`roadmap.md` está com encoding corrompido** (ex.: `portuguA�s`, `prAc-visualizaA�o`). Não
  causa problema funcional (é só um `.md` não importado), mas está ilegível.
- **`src/routes/README.md`** documenta convenções do TanStack Start (inclui exemplos de rotas que
  não existem no projeto: `about.tsx`, `users/...`). Mantido como referência do framework.
- **`.lovable/project.json`** aponta para `template: tanstack_start_ts_current` +
  `revision: tanstack_start_ts_current-4293eb87cdb8`. Removê-lo pode desalinhar o editor do
  Lovable do template atual. **Mantido por dúvida.**
- **Erros de formatação pré-existentes:** `npm run lint` falha com ~264 erros `prettier/prettier`
  (o código do app usa aspas simples e linhas muito longas, enquanto o `.prettierrc` pede aspas
  duplas e `printWidth: 100`). **Não foi corrigido** (formatar tudo geraria um diff gigantesco e
  mudaria estilos). Os 10 *warnings* restantes são `react-hooks/exhaustive-deps` e
  `react-refresh/only-export-components`.
- **`npm audit` reporta 1 vulnerabilidade "high"** (na árvore de dependências). Não foi tratada
  (a tarefa proibia atualizar versões).
- O `package.json` mantém `"name": "tanstack_start_ts"` (nome do template) e o `overrides` de
  `rolldown` (pin de segurança do Vite 8). Ambos mantidos.

### 11.2 Decisões da limpeza que ficaram como "dúvida"

| Item | Decisão |
| --- | --- |
| `@fontsource/arimo` (dependência) | **Removida** na correção da fonte — os subsets não têm `≤` (seção 7.3) |
| `@tanstack/router-plugin` | **Mantida** — pin de versão de dependência do TanStack Start |
| `nitro`, `vite-tsconfig-paths`, `@tailwindcss/vite` | **Mantidos** — peers do preset do Lovable usados no build |
| `@tanstack/react-query` | **Mantida** — exigida pelo `createRootRouteWithContext` do Router |
| `.lovable/project.json` | **Mantido** — metadado do editor do Lovable |
| `src/routes/README.md`, `roadmap.md` | **Mantidos** — documentação (o `roadmap.md` com encoding quebrado) |
| `NotFoundComponent` (dentro de `__root.tsx`) | **Mantido** — está ligado a `notFoundComponent` da rota raiz |
| Exports não usados em `src/components/ui/*` | **Mantidos** — API de biblioteca vendorizada |
| `src/lib/lovable-error-reporting.ts` | **Mantido** — código de runtime do error boundary |

---

## 12. Relatório da limpeza

> Todas as mudanças estão em commits separados e reversíveis (branch `master`, base `5f8c32c`
> = "snapshot inicial do projeto antes da limpeza").

| # | Commit | O que fez |
| --- | --- | --- |
| 0 | `5f8c32c` | snapshot inicial (o repositório **não** era um repositório git; `git init` + commit inicial) |
| 1 | `dd21783` | **chore(ui)**: removeu **36 componentes shadcn/ui** não importados (`accordion`, `alert-dialog`, `alert`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `calendar`, `card`, `carousel`, `chart`, `collapsible`, `context-menu`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`, `label`, `menubar`, `navigation-menu`, `pagination`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `sonner`, `table`, `toggle-group`, `toggle`, `tooltip`) — 3 885 linhas |
| 2 | `2e6837a` | **chore(deps)**: removeu **31 dependências** não usadas (30 `dependencies` + 1 `devDependency`) |
| 3 | `5221743` | **chore**: removeu o hook órfão `src/hooks/use-mobile.tsx` (só era usado pelo `sidebar.tsx` removido) |
| 4 | `5fe3ce5` | **chore**: removeu código morto — diretivas `"use client"` (Next.js) de `command.tsx`/`dialog.tsx`, comentário de template obsoleto no `__root.tsx`, espaço em branco à toa |
| 5 | `354d21b` | **docs**: substituiu o README do template Lovable por documentação do projeto |
| 6 | `095dcea` | **chore**: removeu `bun.lock` e `bunfig.toml` (mantido só `package-lock.json`) e a linha `bun.lock` do `.prettierignore` |
| 7 | `62c8cfa` | **docs**: corrigiu a porta do dev server no README (8080) |
| 8 | `5020955` | **docs**: adicionou `RESUMO_PROJETO.md` |
| 9 | `20c3586` | **feat(pdf)**: versionou `public/fonts/Arimo-Regular.ttf`, `Arimo-Bold.ttf` e `LICENSE-Arimo.txt` |
| 10 | `a6fad98` | **fix(pdf)**: `src/lib/pdf-fonts.ts` passou a registrar a fonte a partir dos TTF servidos em `public/fonts` (com `BASE_URL`) |
| 11 | `d201eb3` | **chore(pdf)**: removeu `src/assets/arimo-400.asset.json`, `src/assets/arimo-700.asset.json` (e a pasta `src/assets/`) e a dependência `@fontsource/arimo` |
| 12 | `1a244a5` | **chore(pdf)**: `console.error('[PDF] …')` em `PdfWorkspace.tsx` e `PdfPages.tsx` |
| 13 | `ad8b108` | **test(pdf)**: teste de regressão dos glifos (`src/lib/pdf-fonts.test.ts` + `src/lib/fontkit.d.ts`) e setup do Vitest tolerante ao ambiente `node` |
| 14 | `980ef08` | **chore**: `teste-saida/` adicionado ao `.gitignore` |

### 12.1 Dependências removidas (31)

`@hookform/resolvers`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`,
`@radix-ui/react-aspect-ratio`, `@radix-ui/react-avatar`, `@radix-ui/react-collapsible`,
`@radix-ui/react-context-menu`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`,
`@radix-ui/react-label`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`,
`@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`,
`@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`,
`@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `@radix-ui/react-tooltip`,
`date-fns`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-hook-form`,
`react-resizable-panels`, `recharts`, `vaul`, `zod` (todas `dependencies`);
`@testing-library/react` (devDependency). Na correção da fonte também saiu `@fontsource/arimo`
(total: **32**).

`npm install` após a remoção: **85 pacotes a menos** (512 auditados).

### 12.2 Arquivos removidos (41)

- 36 componentes em `src/components/ui/` (listados acima);
- `src/hooks/use-mobile.tsx`;
- `bun.lock`;
- `bunfig.toml`;
- `src/assets/arimo-400.asset.json` e `src/assets/arimo-700.asset.json` (pasta `src/assets/`
  removida) — na correção da fonte.

### 12.3 Código morto removido

- `"use client";` em `src/components/ui/command.tsx` e `src/components/ui/dialog.tsx`
  (diretiva do App Router do Next.js, inócua neste projeto Vite/TanStack);
- comentário de template `// Replace these placeholders with the app's name and description when
  first building the app.` em `src/routes/__root.tsx`;
- espaço em branco final em `src/routes/index.tsx`.

### 12.4 Verificações executadas após CADA categoria

| Verificação | Resultado |
| --- | --- |
| `npm run build` (Vite + Nitro/Cloudflare) | ✅ sucesso em todas as categorias |
| `npx tsc --noEmit` | ✅ 0 erros em todas as categorias |
| `npm test` (Vitest) | ✅ 3 arquivos / 12 testes passando (após a correção da fonte) |
| `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` | ✅ 0 avisos (nenhum import/variável morta restante) |
| `npm run dev` | ✅ sobe em `http://localhost:8080`, SSR responde **HTTP 200** (≈ 210 KB de HTML com "Tabela de Validades") |
| `npm install` (final) | ✅ 512 pacotes auditados, 1 vulnerabilidade high (pré-existente) |

### 12.5 Mantido por dúvida (não removido)

`@tanstack/router-plugin`, `@tanstack/react-query`, `nitro`,
`vite-tsconfig-paths`, `@tailwindcss/vite`, `.lovable/project.json`, `src/routes/README.md`,
`roadmap.md`, `src/lib/lovable-error-reporting.ts`, `NotFoundComponent` (dentro de `__root.tsx`),
exports não usados dos componentes shadcn vendorizados, `components.json` (config do shadcn CLI),
`public/robots.txt`, `public/favicon.ico`,
`src/components/pdf/*`, `src/lib/pdf-fonts.ts`, `src/data/*`, `src/hooks/useLocalStorage.ts`
(conforme a instrução de **não** remover arquivos ligados a dnd-kit, react-pdf ou fontes).

### 12.6 O que **não** foi tocado

Na **limpeza** nenhuma regra de negócio, texto de UI, estilo, cor, fonte ou lógica foi alterada.

Na **correção da fonte** foram tocados apenas: `src/lib/pdf-fonts.ts` (novo `src`),
`src/components/pdf/PdfWorkspace.tsx` e `src/components/pdf/PdfPages.tsx` (**apenas** o `catch`),
`src/test/setup.ts` (guarda `typeof window !== "undefined"` para permitir suítes no ambiente
`node`), os arquivos em `public/fonts/`, a remoção de `src/assets/` e a remoção da dependência
`@fontsource/arimo`. **Layout, estilos, textos da UI e regras de negócio do PDF não foram
alterados** — o documento `TabelaValidadesPDF.tsx` continua idêntico.

### 12.7 Verificação ponta a ponta da correção da fonte (2026-11-16)

| Item | Resultado |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 erros |
| `npm run build` | ✅ sucesso (`.output/` gerado) |
| `npm test` | ✅ 3 arquivos / 12 testes (inclui o teste de regressão dos glifos) |
| `GET /fonts/Arimo-Regular.ttf` | ✅ **200**, `font/ttf`, 318 320 B |
| `GET /fonts/Arimo-Bold.ttf` | ✅ **200**, `font/ttf`, 318 844 B |
| Pré-visualização | ✅ renderizada (2 páginas), **sem** `.preview-error`, **sem** toast de erro |
| Botão "Exportar PDF" | ✅ habilitado (39/39 produtos marcados) |
| `console.error` de `[PDF]` | ✅ **nenhum** em regime permanente (4 s sem alterações) |
| PDF exportado | ✅ `teste-saida/tabela-de-validades.pdf`, 21 542 B, `%PDF-1.3`, `%%EOF` ok |
| Número de páginas | ✅ **2** |
| `"Refrigerado (≤ 5 °C)"` | ✅ presente e correto nas páginas 1 e 2 (`≤` U+2264 real, sem `.notdef`) |
| `"Congelado (≤ –18 °C)"` | ✅ presente e correto nas páginas 1 e 2 (`–` U+2013 e `°` U+00B0 reais) |
| Título | ✅ presente nas **2** páginas (cabeçalho `fixed` se repete) |
| Logo | ✅ 1 imagem por página (presente nas **2** páginas) |
| Rodapé | ✅ **ocorrência única** (1× no PDF inteiro), no final da última página |
| Acentos (`Ã Ç Ó Ê`) | ✅ renderizados corretamente (BAIÃO, BOBÓ, BRÓCOLIS, MANDIOCA, PARMESÃO…) |
| Rasterizações | ✅ `teste-saida/pagina-1.png` e `teste-saida/pagina-2.png` |
| Leitor nativo em iframe | ✅ removido posteriormente para evitar render duplicado |

---

## 13. Como rodar

Requisitos: **Node.js 20+** e **npm**.

```sh
# instalar dependências
npm install

# desenvolvimento (http://localhost:8080)
npm run dev

# build de produção (gera .output/ com cliente + server para Cloudflare Worker)
npm run build

# servir o build de produção
npm run preview

# testes (Vitest)
npm test

# lint (ESLint + Prettier como regra) / formatação
npm run lint
npm run format
```

> **Estado atual:** `npm run build`, `npx tsc --noEmit` e `npm test` passam.
> `npm run dev` sobe sem erro de compilação e a **pré-visualização e a exportação de PDF funcionam
> localmente** (fonte do PDF servida a partir de `public/fonts/` — ver seções 7 e 10).

---

## 14. Glossário rápido

| Termo | Significado neste projeto |
| --- | --- |
| `TabelaValidadesPDF` | componente React-PDF; a **única** fonte de verdade do layout impresso |
| `PdfWorkspace` | componente React que orquestra a geração do blob e o `PdfPages` |
| `PdfPages` | rasteriza o blob do PDF em PNGs via `pdfjs-dist` para a pré-visualização |
| `debounced` | estado local do `PdfWorkspace` atrasado em 400 ms para não regerar o PDF a cada tecla |
| `onReady` | callback que entrega o `Blob` gerado ao pai (`index.tsx`) para habilitar o botão Exportar |
| `ClientOnly` + `lazy` + `Suspense` | garante que nada do `@react-pdf/renderer` rode no servidor |
| `tv:` | prefixo de todas as chaves do `localStorage` |
| `public/fonts/` | pasta estática com os TTF do Arimo usados no PDF (`Arimo-Regular.ttf`, `Arimo-Bold.ttf`) |
| `BASE_URL` | `import.meta.env.BASE_URL` — base pública do app (`/` por padrão), usada para montar a URL da fonte |
| `Arimo` | família de fonte registrada no `@react-pdf/renderer` (pesos 400 e 700) |
| `≤` / U+2264 | glifo de "menor ou igual" usado nos cabeçalhos das colunas; ausente nos subsets do fontsource |
