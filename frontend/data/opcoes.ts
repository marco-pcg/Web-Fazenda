import type { Opcao } from "@/data/formulario";

export function paraOpcoes<T extends { id: string }>(itens: T[], rotulo: (item: T) => string): Opcao[] {
  return itens.map((item) => ({ valor: item.id, rotulo: rotulo(item) }));
}

export function paraMapa(opcoes: Opcao[]) {
  return Object.fromEntries(opcoes.map((opcao) => [opcao.valor, opcao.rotulo]));
}
