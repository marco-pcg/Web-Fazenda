import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { MoneyText } from "@/components/shared/MoneyText";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { statusVendaConjunta } from "@/components/mercado/statusMercado";
import { opcoesStatusVendaConjunta, type VendaConjunta } from "@/data/cooperativa/vendaConjunta";
import type { Opcao } from "@/data/formulario";
import { formatarDataHora, rotuloDe } from "@/data/rotulos";

function dinheiroOuTraco(valor: number | null) {
  return valor === null ? "-" : <MoneyText valor={valor} />;
}

export function colunasVendasConjuntas(
  nomesProdutos: Record<string, string>,
): Coluna<VendaConjunta>[] {
  return [
    {
      chave: "produtoId",
      titulo: "Produto",
      render: (venda) => rotuloDe(nomesProdutos, venda.produtoId, "Produto"),
    },
    { chave: "temporada", titulo: "Temporada", ordenavel: true },
    {
      chave: "status",
      titulo: "Status",
      render: (venda) => <StatusBadge status={venda.status} mapa={statusVendaConjunta} />,
    },
    {
      chave: "valorBruto",
      titulo: "Valor bruto",
      ordenavel: true,
      render: (venda) => dinheiroOuTraco(venda.valorBruto),
    },
    { chave: "taxa", titulo: "Taxa", render: (venda) => dinheiroOuTraco(venda.taxa) },
    {
      chave: "valorLiquido",
      titulo: "Valor líquido",
      render: (venda) => dinheiroOuTraco(venda.valorLiquido),
    },
    {
      chave: "criadoEm",
      titulo: "Criada em",
      render: (venda) => formatarDataHora(venda.criadoEm),
    },
  ];
}

export function filtrosVendasConjuntas(produtos: Opcao[], turmas: Opcao[]): Filtro[] {
  const filtros: Filtro[] = [
    { nome: "produto_id", rotulo: "Produto", tipo: "select", opcoes: produtos },
    { nome: "status", rotulo: "Status", tipo: "select", opcoes: opcoesStatusVendaConjunta },
    { nome: "temporada", rotulo: "Temporada", tipo: "numero", placeholder: "Ex.: 1" },
  ];
  if (turmas.length > 0) {
    filtros.push({ nome: "turma_id", rotulo: "Turma", tipo: "select", opcoes: turmas });
  }
  return filtros;
}
