// @vitest-environment node
import { describe, expect, it } from 'vitest';
import React from 'react';
import { Font, renderToBuffer } from '@react-pdf/renderer';
import { resolve } from 'node:path';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

// Registra fontes Arimo locais antes de importar o componente
Font.register({
  family: 'Arimo',
  fonts: [
    { src: resolve(process.cwd(), 'public/fonts/Arimo-Regular.ttf'), fontWeight: 400 },
    { src: resolve(process.cwd(), 'public/fonts/Arimo-Bold.ttf'), fontWeight: 700 },
  ],
});

async function extrairTextoPorPagina(buffer: Buffer): Promise<string[]> {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
    useSystemFonts: true,
  }).promise;

  const paginas: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const textoPagina = content.items
      .map((item: any) => ('str' in item && typeof item.str === 'string' ? item.str : ''))
      .filter(Boolean)
      .join(' ');
    paginas.push(textoPagina);
  }
  return paginas;
}

describe('PDF – renderização do título da tabela (Node + pdfjs-dist)', () => {
  it('1. título padrão visível: aparece na página 1 e em todas as páginas com os 39 produtos', async () => {
    const { TabelaValidadesPDF } = await import('@/components/pdf/TabelaValidadesPDF');
    const { criarCatalogo } = await import('@/data/produtosPadrao');
    const produtos = criarCatalogo().map(p => ({ ...p, selecionado: true }));
    expect(produtos.length).toBe(39);

    const tituloPadrao = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS';
    const buffer = await renderToBuffer(
      <TabelaValidadesPDF produtos={produtos} titulo={tituloPadrao} />
    );

    const paginas = await extrairTextoPorPagina(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const texto of paginas) {
      expect(texto.toUpperCase()).toContain(tituloPadrao);
    }
  });

  it('2. título oculto (undefined): o texto não aparece', async () => {
    const { TabelaValidadesPDF } = await import('@/components/pdf/TabelaValidadesPDF');
    const { criarCatalogo } = await import('@/data/produtosPadrao');
    const produtos = criarCatalogo().map(p => ({ ...p, selecionado: true }));

    const buffer = await renderToBuffer(
      <TabelaValidadesPDF produtos={produtos} titulo={undefined} />
    );

    const paginas = await extrairTextoPorPagina(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const texto of paginas) {
      expect(texto.toUpperCase()).not.toContain('TABELA DE VALIDADES');
    }
  });

  it('3. título só com espaços: tratado como oculto (não aparece)', async () => {
    const { TabelaValidadesPDF } = await import('@/components/pdf/TabelaValidadesPDF');
    const { criarCatalogo } = await import('@/data/produtosPadrao');
    const produtos = criarCatalogo().map(p => ({ ...p, selecionado: true }));

    const buffer = await renderToBuffer(
      <TabelaValidadesPDF produtos={produtos} titulo="     " />
    );

    const paginas = await extrairTextoPorPagina(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const texto of paginas) {
      expect(texto.toUpperCase()).not.toContain('TABELA DE VALIDADES');
    }
  });

  it('4. título de ~120 caracteres: o texto aparece completo', async () => {
    const { TabelaValidadesPDF } = await import('@/components/pdf/TabelaValidadesPDF');
    const { criarCatalogo } = await import('@/data/produtosPadrao');
    const produtos = criarCatalogo().map(p => ({ ...p, selecionado: true }));

    const titulo120 = 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS NO ESTABELECIMENTO MATRIZ DA REDE DE RESTAURANTES DE SAO PAULO 2026';
    expect(titulo120.length).toBeGreaterThanOrEqual(115);
    expect(titulo120.length).toBeLessThanOrEqual(125);

    const buffer = await renderToBuffer(
      <TabelaValidadesPDF produtos={produtos} titulo={titulo120} />
    );

    const paginas = await extrairTextoPorPagina(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const texto of paginas) {
      expect(texto.toUpperCase()).toContain('TABELA DE VALIDADES PARA ITENS ABERTOS');
      expect(texto.toUpperCase()).toContain('SAO PAULO 2026');
    }
  });
});
