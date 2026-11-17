import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import '@/lib/pdf-fonts';
import type { Produto } from '@/data/produtosPadrao';
export type TabelaProps = { logo?: string | undefined; titulo?: string | undefined; produtos: Produto[]; rodape?: string | undefined };
// PDF colors are print-specific, independent of the editor theme.
// Título: maxLength=120 chars, fonte 10.5 pt, largura útil ~510 pt (A4 595 – 2×40 margens).
// Largura média de um glifo Arimo Bold em 10.5 pt ≈ 6 pt → ~85 chars/linha → 120 chars cabem em 2 linhas.
// Altura fixa de 2 linhas (2 × 10.5 × 1.2 ≈ 25.2) + padding vertical 2×4.5 ≈ 34 pt garante que
// um título longo não ultrapasse o bloco fixo. overflow:'hidden' corta caso exceda.
const TITLE_HEIGHT = 34; // pt – altura fixa do bloco do título (pior caso: 2 linhas)
const LOGO_HEIGHT = 70;  // pt – altura reservada à área da logo
const COLUMNS_HEIGHT = 24; // pt – altura da linha de cabeçalho das colunas
const TOP_MARGIN = 40;   // pt – paddingTop da página = margem superior
// paddingTop da página reserva espaço para o bloco fixo (position:'absolute')
const PADDING_WITH_TITLE = TOP_MARGIN + LOGO_HEIGHT + TITLE_HEIGHT + COLUMNS_HEIGHT;    // 168
const PADDING_WITHOUT_TITLE = TOP_MARGIN + LOGO_HEIGHT + COLUMNS_HEIGHT;                // 134
const BORDER_COLOR = '#000000';
const BORDER_WIDTH = 0.75;
const styles = StyleSheet.create({
  page: { paddingHorizontal: 40, paddingBottom: 40, fontFamily: 'Arimo', fontSize: 7.5, color: '#000000', backgroundColor: '#ffffff' },
  header: { position: 'absolute', top: 40, left: 40, right: 40 },
  logo: { height: LOGO_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  image: { width: 180, height: 70, objectFit: 'contain' },
  // Célula do título: única célula de largura total, contorno igual ao da tabela.
  // borderBottom separa o título do cabeçalho das colunas (sem linha dupla: a borda inferior
  // desta célula coincide com a borda superior da linha de cabeçalho, que não tem borderTopWidth).
  titleCell: {
    height: TITLE_HEIGHT,
    overflow: 'hidden',
    borderTopWidth: BORDER_WIDTH,
    borderLeftWidth: BORDER_WIDTH,
    borderRightWidth: BORDER_WIDTH,
    borderBottomWidth: BORDER_WIDTH,
    borderColor: BORDER_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4.5,
    paddingHorizontal: 4,
  },
  titleText: { fontSize: 10.5, fontWeight: 700, textAlign: 'center' },
  // Linha de cabeçalho das colunas: sem borderTopWidth quando há título (a borda inferior do
  // título já forma o contorno); com borderTopWidth quando não há título (primeira linha da tabela).
  columns: { height: COLUMNS_HEIGHT, flexDirection: 'row', backgroundColor: '#f2f2f2', borderLeftWidth: BORDER_WIDTH },
  columnsWithTopBorder: { borderTopWidth: BORDER_WIDTH },
  row: { flexDirection: 'row', minHeight: 18, borderLeftWidth: BORDER_WIDTH },
  cell: { borderRightWidth: BORDER_WIDTH, borderBottomWidth: BORDER_WIDTH, paddingVertical: 2.5, paddingHorizontal: 4, justifyContent: 'center', width: '25%' },
  first: { width: '50%' },
  centered: { textAlign: 'center' },
  heading: { fontWeight: 700, fontSize: 8.5, textAlign: 'center' },
  footer: { marginTop: 10, fontWeight: 700, fontSize: 7.5 },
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
