import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { ItemEstoque } from "@/data/estoque/estoque";
import type { Opcao } from "@/data/formulario";
import { formatarQuantidade } from "@/data/moeda";
import { rotuloDe } from "@/data/rotulos";

export function colunasEstoque(nomesFazendas: Record<string, string>): Coluna<ItemEstoque>[] {
  return [
    {
      chave: "fazendaId",
      titulo: "Fazenda",
      render: (item) => rotuloDe(nomesFazendas, item.fazendaId, "Fazenda"),
    },
    { chave: "produto", titulo: "Produto", ordenavel: true },
    {
      chave: "quantidade",
      titulo: "Quantidade",
      ordenavel: true,
      render: (item) => formatarQuantidade(item.quantidade),
    },
    {
      chave: "racao",
      titulo: "Ração da fazenda",
      ordenavel: true,
      render: (item) => formatarQuantidade(item.racao),
    },
  ];
}

export function filtrosEstoque(produtos: Opcao[], fazendas: Opcao[]): Filtro[] {
  const filtros: Filtro[] = [
    { nome: "produto_id", rotulo: "Produto", tipo: "select", opcoes: produtos },
  ];
  if (fazendas.length > 1) {
    filtros.unshift({ nome: "fazenda_id", rotulo: "Fazenda", tipo: "select", opcoes: fazendas });
  }
  return filtros;
}
