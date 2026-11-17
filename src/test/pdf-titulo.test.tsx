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

const LOGO_PNG_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

interface ItemTexto {
  str: string;
  y: number;
}

async function extrairPaginasComItens(buffer: Buffer): Promise<{ texto: string; itens: ItemTexto[] }[]> {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
    useSystemFonts: true,
  }).promise;

  const paginas: { texto: string; itens: ItemTexto[] }[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const itens: ItemTexto[] = [];
    for (const item of content.items) {
      if ('str' in item && typeof item.str === 'string' && 'transform' in item && Array.isArray(item.transform)) {
        itens.push({ str: item.str, y: item.transform[5] });
      }
    }
    const texto = itens
      .map(it => it.str)
      .filter(Boolean)
      .join(' ');
    paginas.push({ texto, itens });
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

    const paginas = await extrairPaginasComItens(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const { texto } of paginas) {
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

    const paginas = await extrairPaginasComItens(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const { texto } of paginas) {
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

    const paginas = await extrairPaginasComItens(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const { texto } of paginas) {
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

    const paginas = await extrairPaginasComItens(buffer);
    expect(paginas.length).toBeGreaterThanOrEqual(1);
    for (const { texto } of paginas) {
      expect(texto.toUpperCase()).toContain('TABELA DE VALIDADES PARA ITENS ABERTOS');
      expect(texto.toUpperCase()).toContain('SAO PAULO 2026');
    }
  });
});

describe('PDF – Tarefa 5: espaço entre logo e tabela nos 4 casos', () => {
  const casos = [
    { nome: 'caso (logo, título)', logo: LOGO_PNG_BASE64, titulo: 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS', temTitulo: true },
    { nome: 'caso (logo, sem título)', logo: LOGO_PNG_BASE64, titulo: undefined, temTitulo: false },
    { nome: 'caso (sem logo, título)', logo: undefined, titulo: 'TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS', temTitulo: true },
    { nome: 'caso (sem logo, sem título)', logo: undefined, titulo: undefined, temTitulo: false },
  ];

  for (const c of casos) {
    it(`39 produtos: ${c.nome} renderiza corretamente em todas as páginas`, async () => {
      const { TabelaValidadesPDF } = await import('@/components/pdf/TabelaValidadesPDF');
      const { criarCatalogo } = await import('@/data/produtosPadrao');
      const produtos = criarCatalogo().map(p => ({ ...p, selecionado: true }));

      const buffer = await renderToBuffer(
        <TabelaValidadesPDF produtos={produtos} logo={c.logo} titulo={c.titulo} />
      );

      const paginas = await extrairPaginasComItens(buffer);
      expect(paginas.length).toBeGreaterThanOrEqual(1);

      for (const { texto, itens } of paginas) {
        // Cabeçalho "Produtos" aparece em todas as páginas
        expect(itens.some(it => it.str === 'Produtos')).toBe(true);

        // Título aparece se visível, ou não aparece se oculto
        if (c.temTitulo && c.titulo) {
          expect(texto.toUpperCase()).toContain(c.titulo);
        } else {
          expect(texto.toUpperCase()).not.toContain('TABELA DE VALIDADES');
        }
      }
    });

    it(`2+ páginas: ${c.nome} mantém cabeçalho acima do 1º produto da página 2 (sem sobreposição)`, async () => {
      const { TabelaValidadesPDF } = await import('@/components/pdf/TabelaValidadesPDF');
      const { criarCatalogo } = await import('@/data/produtosPadrao');
      // Duplica produtos para garantir 2+ páginas
      const base = criarCatalogo().map(p => ({ ...p, selecionado: true }));
      const produtos78 = [...base, ...base.map((p, idx) => ({ ...p, id: `dup-${idx}` }))];

      const buffer = await renderToBuffer(
        <TabelaValidadesPDF produtos={produtos78} logo={c.logo} titulo={c.titulo} />
      );

      const paginas = await extrairPaginasComItens(buffer);
      expect(paginas.length).toBeGreaterThanOrEqual(2);

      const isHeader = (str: string) =>
        str === 'Produtos' ||
        str.includes('Refrigerado') ||
        str.includes('Congelado') ||
        str.includes('TABELA') ||
        str.trim() === '';

      // Verifica página 2: cabeçalho "Produtos" fica acima (y maior em coordenadas PDF) do primeiro produto
      const page2 = paginas[1]!;
      const produtosHeader = page2.itens.find(it => it.str === 'Produtos');
      const firstProduct = page2.itens.find(it => !isHeader(it.str));

      expect(produtosHeader).toBeDefined();
      expect(firstProduct).toBeDefined();
      // Em coordenadas PDF, y cresce para cima, logo o cabeçalho no topo tem y estritamente maior que os produtos abaixo
      expect(produtosHeader!.y).toBeGreaterThan(firstProduct!.y);
    });
  }
});
