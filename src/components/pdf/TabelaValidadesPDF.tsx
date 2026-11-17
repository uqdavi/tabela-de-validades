import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import '@/lib/pdf-fonts';
import type { Produto } from '@/data/produtosPadrao';
export type TabelaProps = { logo?: string | undefined; titulo?: string | undefined; produtos: Produto[]; rodape?: string | undefined };

// ─── Constantes de estilo do PDF ────────────────────────────────────────────
// Bordas: cor e espessura únicas usadas por TODAS as células (título, cabeçalho, linhas).
// A causa do bug "borda clara" era a ausência de borderColor explícita nas células do
// cabeçalho e das linhas – o react-pdf interpretava a cor padrão como cinza/transparente.
const BORDA_COR = '#000000';
const BORDA_ESP = 0.75; // pt

// Fontes (pt)
const FONTE_CORPO    = 10;    // nome do produto e prazos
const FONTE_CABECALHO = 11.5; // "Produtos / Refrigerado / Congelado"
const FONTE_TITULO   = 13;    // célula do título
const FONTE_RODAPE   = 10;    // rodapé (negrito + maiúsculas)

// Dimensões do bloco fixo (repetido em todas as páginas)
const LOGO_HEIGHT = 70;   // pt – área reservada à logo (inalterada)
const TOP_MARGIN  = 40;   // pt – margem superior da página

// TITLE_HEIGHT: pior caso de quebra para maxLength=120 chars em 13 pt Bold.
// Largura útil = 515 – 2×4 = 507 pt. 'M' (glifo mais largo) ≈ 10.8 pt/glifo →
// 507/10.8 ≈ 47 M's por linha → 120 chars → ≤ 3 linhas.
// 3 × (13 × 1.2) + 2 × 4 = 46.8 + 8 = 54.8 → arredondado para 55 pt.
const TITLE_HEIGHT   = 55; // pt – altura fixa (pior caso: 3 linhas a 13 pt Bold)
const COLUMNS_HEIGHT = 26; // pt – 1 linha a 11.5 pt × 1.2 ≈ 13.8 + 2×4 pad ≈ 21.8; 26 pt para conforto visual

// paddingTop da página = espaço reservado ao bloco fixo position:'absolute'
const PADDING_WITH_TITLE    = TOP_MARGIN + LOGO_HEIGHT + TITLE_HEIGHT + COLUMNS_HEIGHT; // 191
const PADDING_WITHOUT_TITLE = TOP_MARGIN + LOGO_HEIGHT + COLUMNS_HEIGHT;                // 136

// Larguras das colunas – 50 % / 25 % / 25 %
// A 11.5 pt Bold: "Congelado (≤ –18 °C)" = 115.1 pt < 120.8 pt disponíveis (25 % – 2×4 pad). OK.
// A 10 pt Regular: "QUEIJO COALHO, MANTEIGA OU MUSSARELA" = 222.3 pt < 249.5 pt (50 % – 8). OK.
// Não é necessário ajustar para 48/26/26.
const COL_FIRST  = '50%';
const COL_SECOND = '25%';
const COL_THIRD  = '25%';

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
  logo: { height: LOGO_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  image: { width: 180, height: 70, objectFit: 'contain' },

  // ── Célula do título ──
  // overflow:'hidden' garante que texto além de 3 linhas não vaze para fora do bloco fixo.
  // borderColor declarado explicitamente em todas as células (evita herança ambígua no react-pdf).
  titleCell: {
    height: TITLE_HEIGHT,
    overflow: 'hidden',
    borderTopWidth: BORDA_ESP,
    borderLeftWidth: BORDA_ESP,
    borderRightWidth: BORDA_ESP,
    borderBottomWidth: BORDA_ESP,
    borderColor: BORDA_COR,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  titleText: { fontSize: FONTE_TITULO, fontWeight: 700, textAlign: 'center' },

  // ── Cabeçalho das colunas ──
  // Sem borderTopWidth quando há título (a borda inferior do título já faz o contorno);
  // recebe columnsWithTopBorder quando não há título (primeira linha da tabela).
  columns: {
    height: COLUMNS_HEIGHT,
    flexDirection: 'row',
    backgroundColor: '#f2f2f2',
    borderLeftWidth: BORDA_ESP,
    borderColor: BORDA_COR,
  },
  columnsWithTopBorder: { borderTopWidth: BORDA_ESP },

  // ── Linhas de produto ──
  row: { flexDirection: 'row', minHeight: 15, borderLeftWidth: BORDA_ESP, borderColor: BORDA_COR },

  // ── Células (cabeçalho + produto) ──
  cell: {
    borderRightWidth: BORDA_ESP,
    borderBottomWidth: BORDA_ESP,
    borderColor: BORDA_COR,
    paddingVertical: 1.5,
    paddingHorizontal: 4,
    justifyContent: 'center',
    width: COL_THIRD,
  },
  first: { width: COL_FIRST },
  centered: { textAlign: 'center' },
  heading: { fontWeight: 700, fontSize: FONTE_CABECALHO, textAlign: 'center' },
  headingCell: { paddingVertical: 3 },   // padding maior nas células do cabeçalho
  footer: { marginTop: 10, fontWeight: 700, fontSize: FONTE_RODAPE },
});

export function TabelaValidadesPDF({ logo, titulo, produtos, rodape }: TabelaProps) {
  const paddingTop = titulo ? PADDING_WITH_TITLE : PADDING_WITHOUT_TITLE;
  return <Document title="Tabela de Validades" language="pt-BR"><Page size="A4" style={[styles.page, { paddingTop }]}>
    <View fixed style={styles.header}>
      <View style={styles.logo}>{logo && <Image src={logo} style={styles.image} />}</View>
      {titulo && (
        <View style={styles.titleCell}>
          <Text style={styles.titleText}>{titulo.toUpperCase()}</Text>
        </View>
      )}
      <View style={[styles.columns, titulo ? undefined : styles.columnsWithTopBorder]}>
        <View style={[styles.cell, styles.first, styles.headingCell]}><Text style={styles.heading}>Produtos</Text></View>
        <View style={[styles.cell, styles.headingCell]}><Text style={styles.heading}>Refrigerado (≤ 5 °C)</Text></View>
        <View style={[styles.cell, styles.headingCell]}><Text style={styles.heading}>Congelado (≤ –18 °C)</Text></View>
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

// Exporta constantes para uso nos testes de medição de fonte
export const PDF_CONSTANTS = {
  BORDA_COR, BORDA_ESP,
  FONTE_CORPO, FONTE_CABECALHO, FONTE_TITULO, FONTE_RODAPE,
  TITLE_HEIGHT, COLUMNS_HEIGHT, LOGO_HEIGHT, TOP_MARGIN,
  PADDING_WITH_TITLE, PADDING_WITHOUT_TITLE,
  COL_FIRST, COL_SECOND, COL_THIRD,
};
