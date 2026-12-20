import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import { registrarFontes } from '@/lib/pdf-fonts';
registrarFontes();
import type { Produto } from '@/data/produtosPadrao';
export type TabelaProps = { logo?: string | undefined; titulo?: string | undefined; produtos: Produto[]; rodape?: string | undefined };

// ─── Constantes de borda ─────────────────────────────────────────────────────
// Cor e espessura únicas. Cada aresta é desenhada EXATAMENTE UMA VEZ:
// nenhum contêiner desenha borda – somente as células individuais.
// Isso elimina o bug de "borda clara" causado por borderColor aplicado a
// contêineres vs. células (o react-pdf não herda borderColor de forma uniforme).
const BORDA_COR = '#000';
const BORDA_ESP = 1; // pt

// ─── Fontes (pt) ─────────────────────────────────────────────────────────────
const FONTE_CORPO     = 10;   // nome do produto e prazos
const FONTE_CABECALHO = 11.5; // "Produtos / Refrigerado / Congelado"
const FONTE_TITULO    = 13;   // célula do título
const FONTE_RODAPE    = 10;   // rodapé

// ─── Dimensões do bloco fixo ──────────────────────────────────────────────────
const LOGO_HEIGHT    = 70;  // pt – altura da área da logo quando presente
const LOGO_GAP       = 10;  // pt – espaço entre a base da logo e a tabela quando presente
const TOP_MARGIN     = 40;  // pt – margem superior da página
const COLUMNS_HEIGHT = 26;  // pt – altura da linha de cabeçalho das colunas

// ─── Largura disponível para a célula do título ───────────────────────────────
// A4: 595 pt; margens horizontais: 2 × 40 = 80; paddingH do título: 2 × 4 = 8 → 507 pt.
const TITULO_AVAIL_PT = 515 - 4 * 2;

// ─── Estimador de linhas do título (browser-safe, sem fontkit) ───────────────
// avgUnitsPerChar e unitsPerEm medidos via fontkit/Arimo-Bold.ttf (src/test/scratch-avg-width.mjs).
// Validado: prevê corretamente 1, 2 e 3 linhas para títulos de 54, 84 e 120 chars.
const ARIMO_BOLD_AVG_UNITS = 1378; // unidades de fonte (média A–Z + espaço)
const ARIMO_BOLD_UPM       = 2048; // unitsPerEm

// TITLE_LINE_H: altura de uma linha do título = tamanho da fonte × fator de entrelinhas (~15.5 pt).
// TITLE_PAD_V: padding vertical de cada lado (pt).
// BORDA_ESP: espessura da borda da célula (1 pt acima e 1 pt abaixo = 2 pt).
// Para 1 linha: 1 × 15.5 + 4 × 2 + 1 × 2 = 25.5 pt (respeita a faixa 23–26 pt).
const TITLE_LINE_H  = 15.5; // pt
const TITLE_PAD_V   = 4;    // pt

/** Altura da célula do título em pt para `nLinhas` linhas (inclui padding e bordas). */
export function alturasCelulaTitulo(nLinhas: number): number {
  if (nLinhas <= 0) return 0;
  return nLinhas * TITLE_LINE_H + TITLE_PAD_V * 2 + BORDA_ESP * 2;
}

/** Largura estimada de `texto` em pt à fonte `fontSize` usando Arimo Bold. */
export function estimarLarguraTitulo(texto: string, fontSize: number): number {
  return (texto.length * ARIMO_BOLD_AVG_UNITS / ARIMO_BOLD_UPM) * fontSize;
}

/** Número de linhas que `texto` ocupa no título (arredondado para cima). Retorna 0 se vazio. */
export function estimarLinhasTitulo(texto: string): number {
  const limpo = texto.trim();
  if (!limpo) return 0;
  return Math.max(1, Math.ceil(estimarLarguraTitulo(limpo, FONTE_TITULO) / TITULO_AVAIL_PT));
}

/**
 * Altura total do bloco fixo (posição absoluta) = logo + gap (se houver) + título (se visível) + cabeçalho.
 * Usado como `paddingTop` da página para reservar espaço sem sobreposição em nenhuma página.
 *
 * @param logoPresente  - true quando uma imagem de logo foi fornecida
 * @param titulo        - texto do título (undefined ou só espaços = título oculto)
 */
export function calcPaddingTop(logoPresente: boolean, titulo: string | undefined): number {
  const logoH       = logoPresente ? LOGO_HEIGHT + LOGO_GAP : 0;
  const textoLimpo  = typeof titulo === 'string' ? titulo.trim() : '';
  const tituloH     = textoLimpo ? alturasCelulaTitulo(estimarLinhasTitulo(textoLimpo)) : 0;
  return TOP_MARGIN + logoH + tituloH + COLUMNS_HEIGHT;
}

// ─── Larguras das colunas ─────────────────────────────────────────────────────
// Validação via fontkit (pdf-colunas.test.ts): a 11.5 pt Bold todos os cabeçalhos
// cabem em uma linha na coluna de 25%. Não é preciso ajustar para 48/26/26.
const COL_FIRST  = '50%';
const COL_SECOND = '25%';
const COL_THIRD  = '25%';

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 40,
    paddingBottom: 40,
    fontFamily: 'Arimo',
    fontSize: FONTE_CORPO,
    color: '#000000',
    backgroundColor: '#ffffff',
  },
  header: { position: 'absolute', top: TOP_MARGIN, left: 40, right: 40 },
  logo: { height: LOGO_HEIGHT, alignItems: 'center', justifyContent: 'center', marginBottom: LOGO_GAP },
  image: { width: 180, height: 70, objectFit: 'contain' },

  // ── Célula do título ──
  // Todas as 4 arestas desenhadas pela própria célula (única "linha" da tabela neste nível).
  titleCell: {
    overflow: 'hidden',
    paddingVertical: TITLE_PAD_V,
    paddingHorizontal: 4,
    borderTopWidth: BORDA_ESP,
    borderLeftWidth: BORDA_ESP,
    borderRightWidth: BORDA_ESP,
    borderBottomWidth: BORDA_ESP,
    borderColor: BORDA_COR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleText: { fontSize: FONTE_TITULO, fontWeight: 700, textAlign: 'center' },

  // ── Cabeçalho e linhas: sem borda nos contêineres ──
  // O react-pdf não herda borderColor de contêineres de forma confiável;
  // cada célula declara suas próprias bordas → aresta única, espessura uniforme.
  columns: { height: COLUMNS_HEIGHT, flexDirection: 'row', backgroundColor: '#f2f2f2' },
  row: { flexDirection: 'row', minHeight: 15 },

  // Célula base: aresta direita + inferior
  cell: {
    borderRightWidth: BORDA_ESP,
    borderBottomWidth: BORDA_ESP,
    borderColor: BORDA_COR,
    paddingVertical: 1.5,
    paddingHorizontal: 4,
    justifyContent: 'center',
    width: COL_THIRD,
  },
  // Primeira coluna de qualquer linha: adiciona aresta esquerda
  cellLeft: { borderLeftWidth: BORDA_ESP },
  // Primeira linha da tabela quando não há título: adiciona aresta superior
  cellTop: { borderTopWidth: BORDA_ESP },

  first: { width: COL_FIRST },
  centered: { textAlign: 'center' },
  heading: { fontWeight: 700, fontSize: FONTE_CABECALHO, textAlign: 'center' },
  headingPad: { paddingVertical: 3 },
  footer: { marginTop: 10, fontWeight: 700, fontSize: FONTE_RODAPE },
});

export function TabelaValidadesPDF({ logo, titulo, produtos, rodape }: TabelaProps) {
  registrarFontes();
  const tituloLimpo = typeof titulo === 'string' ? titulo.trim() : '';
  const temTitulo = tituloLimpo.length > 0;
  const paddingTop = calcPaddingTop(!!logo, temTitulo ? tituloLimpo : undefined);
  const tituloH = temTitulo ? alturasCelulaTitulo(estimarLinhasTitulo(tituloLimpo)) : 0;
  const topBorder = temTitulo ? undefined : styles.cellTop;

  return <Document title="Tabela de Validades" language="pt-BR"><Page size="A4" style={[styles.page, { paddingTop }]}>
    <View fixed style={styles.header}>
      {logo && <View style={styles.logo}><Image src={logo} style={styles.image} /></View>}
      {temTitulo && (
        <View style={[styles.titleCell, { height: tituloH }]}>
          <Text style={styles.titleText}>{tituloLimpo.toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.columns}>
        <View style={[styles.cell, styles.first, styles.cellLeft, styles.headingPad, topBorder]}><Text style={styles.heading}>Produtos</Text></View>
        <View style={[styles.cell, styles.headingPad, topBorder]}><Text style={styles.heading}>Refrigerado (≤ 5 °C)</Text></View>
        <View style={[styles.cell, styles.headingPad, topBorder]}><Text style={styles.heading}>Congelado (≤ –18 °C)</Text></View>
      </View>
    </View>
    {produtos.filter(p => p.selecionado).map(p => <View key={p.id} wrap={false} style={styles.row}>
      <View style={[styles.cell, styles.first, styles.cellLeft]}><Text>{p.nome.toUpperCase()}</Text></View>
      <View style={styles.cell}><Text style={styles.centered}>{p.refrigerado}</Text></View>
      <View style={styles.cell}><Text style={styles.centered}>{p.congelado}</Text></View>
    </View>)}
    {rodape?.trim() && <Text wrap={false} style={styles.footer}>{rodape.toUpperCase()}</Text>}
  </Page></Document>;
}

// Exporta constantes e funções para uso nos testes
export const PDF_CONSTANTS = {
  BORDA_COR, BORDA_ESP,
  FONTE_CORPO, FONTE_CABECALHO, FONTE_TITULO, FONTE_RODAPE,
  LOGO_HEIGHT, LOGO_GAP, TOP_MARGIN, COLUMNS_HEIGHT,
  TITULO_AVAIL_PT, TITLE_LINE_H, TITLE_PAD_V,
  COL_FIRST, COL_SECOND, COL_THIRD,
};
