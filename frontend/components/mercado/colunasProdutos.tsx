import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { MoneyText } from "@/components/shared/MoneyText";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { statusAtivoProduto } from "@/components/mercado/statusMercado";
import type { Produto } from "@/data/produtos/produto";

export const colunasProdutos: Coluna<Produto>[] = [
  { chave: "nome", titulo: "Nome", ordenavel: true },
  { chave: "unidade", titulo: "Unidade" },
  { chave: "chaveEstoque", titulo: "Chave de estoque" },
  {
    chave: "precoBase",
    titulo: "Preço base",
    ordenavel: true,
    render: (produto) => <MoneyText valor={produto.precoBase} />,
  },
  { chave: "sensibilidade", titulo: "Sensibilidade", ordenavel: true },
  {
    chave: "ativo",
    titulo: "Status",
    render: (produto) => <StatusBadge status={produto.ativo} mapa={statusAtivoProduto} />,
  },
];

export const filtrosProdutos: Filtro[] = [
  {
    nome: "ativo",
    rotulo: "Status",
    tipo: "select",
    opcoes: [
      { valor: "true", rotulo: "Ativos" },
      { valor: "false", rotulo: "Inativos" },
    ],
  },
];
