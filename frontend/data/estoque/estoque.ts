export type EstoqueApi = {
  fazenda_id: string;
  racao: number | string;
  produto_id: string | null;
  produto: string | null;
  chave: string | null;
  quantidade: number | string | null;
};

export type ItemEstoque = {
  id: string;
  fazendaId: string;
  produtoId: string | null;
  produto: string;
  chave: string | null;
  quantidade: number;
  racao: number;
};

export function paraItemEstoque(api: EstoqueApi): ItemEstoque {
  return {
    id: `${api.fazenda_id}:${api.chave ?? "vazio"}`,
    fazendaId: api.fazenda_id,
    produtoId: api.produto_id,
    produto: api.produto ?? api.chave ?? "Sem produtos",
    chave: api.chave,
    quantidade: Number(api.quantidade ?? 0),
    racao: Number(api.racao),
  };
}

export function saldoDoProduto(
  estoque: ItemEstoque[],
  fazendaId: string,
  produtoId: string,
) {
  return estoque
    .filter((item) => item.fazendaId === fazendaId && item.produtoId === produtoId)
    .reduce((soma, item) => soma + item.quantidade, 0);
}
