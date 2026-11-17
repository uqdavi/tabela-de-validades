// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as fontkit from 'fontkit';
import { resolve } from 'node:path';
import {
  PDF_CONSTANTS,
  calcPaddingTop,
  alturasCelulaTitulo,
  estimarLinhasTitulo,
  estimarLarguraTitulo,
} from '@/components/pdf/TabelaValidadesPDF';

// ─── Utilitários fontkit ──────────────────────────────────────────────────────
function medirTexto(font: ReturnType<typeof fontkit.openSync>, texto: string, fontSize: number): number {
  const run = font.layout(texto);
  let width = 0;
  for (const glyph of run.glyphs) width += glyph.advanceWidth;
  return (width / font.unitsPerEm) * fontSize;
}

const bold    = fontkit.openSync(resolve('public/fonts/Arimo-Bold.ttf'));
const regular = fontkit.openSync(resolve('public/fonts/Arimo-Regular.ttf'));

const PAGE_WIDTH = 515; // A4 595 − 2 × 40 margens
const PAD_H = 4;        // paddingHorizontal de cada célula (cada lado)

function larguraDisponivel(colPercent: number) {
  return PAGE_WIDTH * colPercent - PAD_H * 2;
}

const FIRST_COL  = parseFloat(PDF_CONSTANTS.COL_FIRST)  / 100;
const SECOND_COL = parseFloat(PDF_CONSTANTS.COL_SECOND) / 100;
const THIRD_COL  = parseFloat(PDF_CONSTANTS.COL_THIRD)  / 100;

// ─── Testes de largura de coluna ──────────────────────────────────────────────
describe('PDF – larguras de coluna (fontkit)', () => {
  it('cabeçalho "Refrigerado (≤ 5 °C)" cabe em uma linha na coluna 25%', () => {
    const w = medirTexto(bold, 'Refrigerado (≤ 5 °C)', PDF_CONSTANTS.FONTE_CABECALHO);
    expect(w).toBeLessThanOrEqual(larguraDisponivel(SECOND_COL));
  });

  it('cabeçalho "Congelado (≤ –18 °C)" cabe em uma linha na coluna 25%', () => {
    const w = medirTexto(bold, 'Congelado (≤ \u201318 \u00b0C)', PDF_CONSTANTS.FONTE_CABECALHO);
    expect(w).toBeLessThanOrEqual(larguraDisponivel(THIRD_COL));
  });

  it('produto mais longo "QUEIJO COALHO, MANTEIGA OU MUSSARELA" cabe em uma linha na coluna 50%', () => {
    const w = medirTexto(regular, 'QUEIJO COALHO, MANTEIGA OU MUSSARELA', PDF_CONSTANTS.FONTE_CORPO);
    expect(w).toBeLessThanOrEqual(larguraDisponivel(FIRST_COL));
  });

  it('"Temperatura Ambiente" cabe em uma linha nas colunas 25%', () => {
    const w = medirTexto(regular, 'Temperatura Ambiente', PDF_CONSTANTS.FONTE_CORPO);
    expect(w).toBeLessThanOrEqual(larguraDisponivel(SECOND_COL));
  });
});

// ─── Testes de estimativa de linhas do título ─────────────────────────────────
describe('PDF – estimarLinhasTitulo', () => {
  const AVAIL = PDF_CONSTANTS.TITULO_AVAIL_PT;

  it('título padrão (54 chars) → 1 linha', () => {
    const titulo = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS';
    // Valida contra fontkit
    const widthReal = medirTexto(bold, titulo, PDF_CONSTANTS.FONTE_TITULO);
    expect(Math.ceil(widthReal / AVAIL)).toBe(1);
    // Estimador do componente concorda
    expect(estimarLinhasTitulo(titulo)).toBe(1);
  });

  it('título longo (84 chars) → 2 linhas', () => {
    const titulo = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS - RESTAURANTE DA ESQUINA LTDA';
    const widthReal = medirTexto(bold, titulo, PDF_CONSTANTS.FONTE_TITULO);
    expect(Math.ceil(widthReal / AVAIL)).toBe(2);
    expect(estimarLinhasTitulo(titulo)).toBe(2);
  });

  it('pior caso: 120 × "M" → 3 linhas', () => {
    const titulo = 'M'.repeat(120);
    const widthReal = medirTexto(bold, titulo, PDF_CONSTANTS.FONTE_TITULO);
    expect(Math.ceil(widthReal / AVAIL)).toBe(3);
    expect(estimarLinhasTitulo(titulo)).toBe(3);
  });
});

// ─── Testes de alturasCelulaTitulo ────────────────────────────────────────────
describe('PDF – alturasCelulaTitulo', () => {
  it('1 linha → entre 23 e 26 pt', () => {
    const h = alturasCelulaTitulo(1);
    expect(h).toBeGreaterThanOrEqual(23);
    expect(h).toBeLessThanOrEqual(26);
  });

  it('3 linhas → não excede 60 pt', () => {
    const h = alturasCelulaTitulo(3);
    expect(h).toBeLessThanOrEqual(60);
  });
});

// ─── Testes de calcPaddingTop (4 casos de logo/título) ───────────────────────
describe('PDF – calcPaddingTop', () => {
  const TOP     = PDF_CONSTANTS.TOP_MARGIN;
  const LOGO    = PDF_CONSTANTS.LOGO_HEIGHT;
  const GAP     = PDF_CONSTANTS.LOGO_GAP;
  const COL_H   = PDF_CONSTANTS.COLUMNS_HEIGHT;
  const titulo1 = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS'; // 1 linha
  const titulo3 = 'M'.repeat(120); // 3 linhas (pior caso)

  it('logo + título (1 linha) → inclui logo, gap e célula do título', () => {
    const p = calcPaddingTop(true, titulo1);
    expect(p).toBe(TOP + LOGO + GAP + alturasCelulaTitulo(1) + COL_H);
  });

  it('logo + sem título → inclui logo e gap, sem espaço do título', () => {
    const p = calcPaddingTop(true, undefined);
    expect(p).toBe(TOP + LOGO + GAP + COL_H);
  });

  it('sem logo + título (1 linha) → sem espaço da logo nem gap', () => {
    const p = calcPaddingTop(false, titulo1);
    expect(p).toBe(TOP + 0 + alturasCelulaTitulo(1) + COL_H);
    expect(p).toBeLessThan(TOP + LOGO + GAP + alturasCelulaTitulo(1) + COL_H);
  });

  it('sem logo + sem título → paddingTop mínimo', () => {
    const p = calcPaddingTop(false, undefined);
    expect(p).toBe(TOP + COL_H);
  });

  it('título só com espaços → tratado como sem título (paddingTop mínimo)', () => {
    const p = calcPaddingTop(false, '    ');
    expect(p).toBe(TOP + COL_H);
  });

  it('título de 3 linhas → paddingTop maior que o de 1 linha', () => {
    const p1 = calcPaddingTop(false, titulo1);
    const p3 = calcPaddingTop(false, titulo3);
    expect(p3).toBeGreaterThan(p1);
  });

  it('com logo = (sem logo) + LOGO_GAP + altura da caixa da logo, para cada combinação de título', () => {
    // Com título de 1 linha
    expect(calcPaddingTop(true, titulo1)).toBe(calcPaddingTop(false, titulo1) + GAP + LOGO);
    // Com título de 3 linhas
    expect(calcPaddingTop(true, titulo3)).toBe(calcPaddingTop(false, titulo3) + GAP + LOGO);
    // Sem título
    expect(calcPaddingTop(true, undefined)).toBe(calcPaddingTop(false, undefined) + GAP + LOGO);
    // Título só com espaços
    expect(calcPaddingTop(true, '   ')).toBe(calcPaddingTop(false, '   ') + GAP + LOGO);
  });
});
