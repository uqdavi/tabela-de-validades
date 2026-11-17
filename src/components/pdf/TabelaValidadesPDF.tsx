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