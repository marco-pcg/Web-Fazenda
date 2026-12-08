import { Button } from "@/components/ui/button";
import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { MoneyText } from "@/components/shared/MoneyText";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { statusOrdem, tipoOrdem } from "@/components/mercado/statusMercado";
import type { Opcao } from "@/data/formulario";
import { formatarQuantidade } from "@/data/moeda";
import {
  opcoesModalidadeOrdem,
  opcoesStatusOrdem,
  opcoesTipoOrdem,
  podeComprarOrdem,
  type Ordem,
} from "@/data/ordens/ordem";
import { formatarDataHora, rotuloDe } from "@/data/rotulos";

export function colunasOrdens(
  nomesProdutos: Record<string, string>,
  nomesFazendas: Record<string, string>,
  perfil: string,
  onComprar?: (ordem: Ordem) => void,
): Coluna<Ordem>[] {
  const colunas: Coluna<Ordem>[] = [
    {
      chave: "tipo",
      titulo: "Tipo",
      render: (ordem) => <StatusBadge status={ordem.tipo} mapa={tipoOrdem} />,
    },
    { chave: "modalidade", titulo: "Modalidade" },
    {
      chave: "produtoId",
      titulo: "Produto",
      render: (ordem) => rotuloDe(nomesProdutos, ordem.produtoId, "Produto"),
    },
    {
      chave: "fazendaId",
      titulo: "Fazenda",
      render: (ordem) => rotuloDe(nomesFazendas, ordem.fazendaId, "Fazenda"),
    },
    {
      chave: "quantidade",
      titulo: "Quantidade",
      ordenavel: true,
      render: (ordem) => formatarQuantidade(ordem.quantidade),
    },
    {
      chave: "valorTotal",
      titulo: "Valor total",
      ordenavel: true,
      render: (ordem) => (ordem.valorTotal === null ? "-" : <MoneyText valor={ordem.valorTotal} />),
    },
    {
      chave: "status",
      titulo: "Status",
      render: (ordem) => <StatusBadge status={ordem.status} mapa={statusOrdem} />,
    },
    {
      chave: "criadoEm",
      titulo: "Criada em",
      render: (ordem) => formatarDataHora(ordem.criadoEm),
    },
  ];

  if (onComprar) {
    colunas.push({
      chave: "comprar",
      titulo: "Compra",
      render: (ordem) =>
        podeComprarOrdem(ordem, perfil) ? (
          <Button size="sm" onClick={() => onComprar(ordem)}>
            Comprar
          </Button>
        ) : null,
    });
  }

  return colunas;
}

export function filtrosOrdens(produtos: Opcao[]): Filtro[] {
  return [
    { nome: "tipo", rotulo: "Tipo", tipo: "select", opcoes: opcoesTipoOrdem },
    { nome: "status", rotulo: "Status", tipo: "select", opcoes: opcoesStatusOrdem },
    { nome: "modalidade", rotulo: "Modalidade", tipo: "select", opcoes: opcoesModalidadeOrdem },
    { nome: "produto_id", rotulo: "Produto", tipo: "select", opcoes: produtos },
  ];
}
