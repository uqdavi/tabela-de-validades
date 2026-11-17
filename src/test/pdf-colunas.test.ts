// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as fontkit from 'fontkit';
import { resolve } from 'node:path';
import { PDF_CONSTANTS } from '@/components/pdf/TabelaValidadesPDF';

// Mede a largura de um texto em pontos tipográficos (pt) usando a fonte fornecida.
function medirTexto(font: ReturnType<typeof fontkit.openSync>, texto: string, fontSize: number): number {
  const run = font.layout(texto);
  let width = 0;
  for (const glyph of run.glyphs) width += glyph.advanceWidth;
  return (width / font.unitsPerEm) * fontSize;
}

const bold    = fontkit.openSync(resolve('public/fonts/Arimo-Bold.ttf'));
const regular = fontkit.openSync(resolve('public/fonts/Arimo-Regular.ttf'));

// Largura útil da página: A4 (595 pt) − 2 × 40 pt de margem horizontal = 515 pt
const PAGE_WIDTH = 515;
const PAD_H = 4; // paddingHorizontal de cada célula (cada lado)

function larguraDisponivel(colPercent: number) {
  return PAGE_WIDTH * colPercent - PAD_H * 2;
}

const FIRST_COL  = parseFloat(PDF_CONSTANTS.COL_FIRST)  / 100; // 0.50
const SECOND_COL = parseFloat(PDF_CONSTANTS.COL_SECOND) / 100; // 0.25
const THIRD_COL  = parseFloat(PDF_CONSTANTS.COL_THIRD)  / 100; // 0.25

describe('PDF – larguras de coluna (fontkit)', () => {
  it('cabeçalho "Refrigerado (≤ 5 °C)" cabe em uma linha na coluna 25%', () => {
    const texto = 'Refrigerado (≤ 5 °C)';
    const w = medirTexto(bold, texto, PDF_CONSTANTS.FONTE_CABECALHO);
    const avail = larguraDisponivel(SECOND_COL);
    expect(w).toBeLessThanOrEqual(avail);
  });

  it('cabeçalho "Congelado (≤ –18 °C)" cabe em uma linha na coluna 25%', () => {
    const texto = 'Congelado (≤ \u201318 \u00b0C)';
    const w = medirTexto(bold, texto, PDF_CONSTANTS.FONTE_CABECALHO);
    const avail = larguraDisponivel(THIRD_COL);
    expect(w).toBeLessThanOrEqual(avail);
  });

  it('produto mais longo "QUEIJO COALHO, MANTEIGA OU MUSSARELA" cabe em uma linha na coluna 50%', () => {
    const texto = 'QUEIJO COALHO, MANTEIGA OU MUSSARELA';
    const w = medirTexto(regular, texto, PDF_CONSTANTS.FONTE_CORPO);
    const avail = larguraDisponivel(FIRST_COL);
    expect(w).toBeLessThanOrEqual(avail);
  });

  it('"Temperatura Ambiente" cabe em uma linha nas colunas 25%', () => {
    const texto = 'Temperatura Ambiente';
    const w = medirTexto(regular, texto, PDF_CONSTANTS.FONTE_CORPO);
    const avail = larguraDisponivel(SECOND_COL);
    expect(w).toBeLessThanOrEqual(avail);
  });
});
