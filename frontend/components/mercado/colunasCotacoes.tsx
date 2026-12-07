import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { MoneyText } from "@/components/shared/MoneyText";
import type { Cotacao } from "@/data/cotacoes/cotacao";
import type { Opcao } from "@/data/formulario";
import { formatarQuantidade } from "@/data/moeda";
import { formatarDataHora, rotuloDe } from "@/data/rotulos";

export function colunasCotacoes(
  nomesProdutos: Record<string, string>,
  precosBase: Record<string, number>,
  nomesTurmas: Record<string, string>,
): Coluna<Cotacao>[] {
  return [
    {
      chave: "produtoId",
      titulo: "Produto",
      render: (cotacao) => rotuloDe(nomesProdutos, cotacao.produtoId, "Produto"),
    },
    {
      chave: "turmaId",
      titulo: "Turma",
      render: (cotacao) => rotuloDe(nomesTurmas, cotacao.turmaId, "Turma"),
    },
    { chave: "temporada", titulo: "Temporada", ordenavel: true },
    {
      chave: "quantidadeVendida",
      titulo: "Vendido",
      ordenavel: true,
      render: (cotacao) => formatarQuantidade(cotacao.quantidadeVendida),
    },
    {
      chave: "precoAtual",
      titulo: "Preço atual",
      ordenavel: true,
      render: (cotacao) => (
        <MoneyText valor={cotacao.precoAtual} anterior={precosBase[cotacao.produtoId]} />
      ),
    },
    {
      chave: "atualizadoEm",
      titulo: "Atualizada em",
      render: (cotacao) => formatarDataHora(cotacao.atualizadoEm),
    },
  ];
}

export function filtrosCotacoes(produtos: Opcao[], turmas: Opcao[]): Filtro[] {
  const filtros: Filtro[] = [
    { nome: "produto_id", rotulo: "Produto", tipo: "select", opcoes: produtos },
    { nome: "temporada", rotulo: "Temporada", tipo: "numero", placeholder: "Ex.: 1" },
  ];
  if (turmas.length > 0) {
    filtros.splice(1, 0, { nome: "turma_id", rotulo: "Turma", tipo: "select", opcoes: turmas });
  }
  return filtros;
}
