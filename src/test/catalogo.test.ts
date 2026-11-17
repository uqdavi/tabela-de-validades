import { describe, it, expect } from 'vitest';
import { criarCatalogo, produtosValidos, opcoesValidade, tituloPadrao } from '@/data/produtosPadrao';
describe('Regras do catálogo', () => {
  it('inicia com 39 produtos desmarcados', () => { const p = criarCatalogo(); expect(p).toHaveLength(39); expect(p.every(i => !i.selecionado)).toBe(true); });
  it('mantém a ordem fornecida', () => { const p = criarCatalogo(); expect(p[0]?.nome).toBe('ARROZ BRANCO OU DE LEITE'); expect(p[38]?.nome).toBe('VINAGRETE'); });
  it('preserva os prazos do catálogo', () => { const p = criarCatalogo(); expect(p[0]?.refrigerado).toBe('3 dias'); expect(p[1]?.congelado).toBe('30 dias'); expect(p[10]?.refrigerado).toBe('Temperatura Ambiente'); });
  it('armazena todos os nomes em maiúsculas', () => { expect(criarCatalogo().every(p => p.nome === p.nome.toUpperCase())).toBe(true); });
  it('rejeita catálogo corrompido e ids duplicados', () => { expect(produtosValidos([{ nome: 'ARROZ' }])).toBe(false); const p = criarCatalogo(); expect(produtosValidos([p[0], p[0]])).toBe(false); expect(produtosValidos(p)).toBe(true); });
  it('oferece prazos de 1 a 30 dias e temperatura ambiente', () => { expect(opcoesValidade[0]).toBe('-'); expect(opcoesValidade[1]).toBe('1 dia'); expect(opcoesValidade[30]).toBe('30 dias'); expect(opcoesValidade.at(-1)).toBe('Temperatura Ambiente'); });
  it('usa o título solicitado', () => { expect(tituloPadrao).toBe('TABELA DE VALIDADES PARA ITENS ABERTOS E/OU PRODUZIDOS'); });
});