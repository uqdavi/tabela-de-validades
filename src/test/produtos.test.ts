import { describe, expect, it } from "vitest";
import type { Produto } from "@/data/produtosPadrao";
import { moverSelecionado, nomeDuplicado, normalizarNome } from "@/lib/produtos";

function produto(id: string, nome: string, selecionado = false): Produto {
  return { id, nome, refrigerado: "3 dias", congelado: "-", selecionado };
}

describe("normalizarNome", () => {
  it("remove acentos, reduz a caixa e colapsa espaços", () => {
    expect(normalizarNome("  Baião   DE   dois  ")).toBe("baiao de dois");
    expect(normalizarNome("Açúcar")).toBe("acucar");
  });
});

describe("nomeDuplicado", () => {
  const produtos = [
    produto("a", "BAIÃO DE DOIS"),
    produto("b", "Molho de Tomate"),
  ];

  it("detecta nomes iguais ignorando acentos, caixa e espaços", () => {
    expect(nomeDuplicado(produtos, " baião  de dois ")).toBe(true);
  });

  it("permite o produto ignorado mantendo os demais", () => {
    expect(nomeDuplicado(produtos, "BAIÃO DE DOIS", "a")).toBe(false);
    expect(nomeDuplicado(produtos, "BAIÃO DE DOIS", "b")).toBe(true);
  });
});

describe("moverSelecionado", () => {
  const produtos = [
    produto("a", "A", true),
    produto("u1", "Não selecionado 1"),
    produto("b", "B", true),
    produto("u2", "Não selecionado 2"),
    produto("c", "C", true),
  ];

  it("move um selecionado para frente usando os índices do array completo", () => {
    const resultado = moverSelecionado(produtos, "a", "c");

    expect(resultado.map((item) => item.id)).toEqual(["u1", "b", "u2", "c", "a"]);
    expect(resultado.filter((item) => !item.selecionado).map((item) => item.id)).toEqual([
      "u1",
      "u2",
    ]);
    expect(resultado).not.toBe(produtos);
  });

  it("move um selecionado para trás sem alterar a ordem relativa dos não selecionados", () => {
    const resultado = moverSelecionado(produtos, "c", "a");

    expect(resultado.map((item) => item.id)).toEqual(["c", "a", "u1", "b", "u2"]);
    expect(resultado.filter((item) => !item.selecionado).map((item) => item.id)).toEqual([
      "u1",
      "u2",
    ]);
  });

  it("devolve o mesmo array quando os ids são iguais ou inexistentes", () => {
    expect(moverSelecionado(produtos, "a", "a")).toBe(produtos);
    expect(moverSelecionado(produtos, "inexistente", "c")).toBe(produtos);
    expect(moverSelecionado(produtos, "a", "inexistente")).toBe(produtos);
  });
});
