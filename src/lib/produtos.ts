import { arrayMove } from "@dnd-kit/sortable";
import type { Produto } from "@/data/produtosPadrao";

export function normalizarNome(nome: string): string {
  return nome
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function nomeDuplicado(
  produtos: Produto[],
  nome: string,
  ignorarId?: string,
): boolean {
  const nomeNormalizado = normalizarNome(nome);
  return produtos.some(
    (produto) =>
      produto.id !== ignorarId && normalizarNome(produto.nome) === nomeNormalizado,
  );
}

export function moverSelecionado(
  produtos: Produto[],
  activeId: string,
  overId: string,
): Produto[] {
  if (activeId === overId) return produtos;

  const activeIndex = produtos.findIndex((produto) => produto.id === activeId);
  const overIndex = produtos.findIndex((produto) => produto.id === overId);
  if (activeIndex === -1 || overIndex === -1) return produtos;

  return arrayMove(produtos, activeIndex, overIndex);
}
