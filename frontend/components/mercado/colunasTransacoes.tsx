import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { MoneyText } from "@/components/shared/MoneyText";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { tipoTransacao } from "@/components/mercado/statusMercado";
import { opcoesTipoTransacao, type Transacao } from "@/data/transacoes/transacao";
import { formatarDataHora, rotuloDe } from "@/data/rotulos";

export function colunasTransacoes(nomesFazendas: Record<string, string>): Coluna<Transacao>[] {
  return [
    {
      chave: "criadoEm",
      titulo: "Data",
      ordenavel: true,
      render: (transacao) => formatarDataHora(transacao.criadoEm),
    },
    {
      chave: "tipo",
      titulo: "Tipo",
      render: (transacao) => <StatusBadge status={transacao.tipo} mapa={tipoTransacao} />,
    },
    {
      chave: "valor",
      titulo: "Valor",
      ordenavel: true,
      render: (transacao) => <MoneyText valor={transacao.valor} />,
    },
    {
      chave: "fazendaId",
      titulo: "Fazenda",
      render: (transacao) => rotuloDe(nomesFazendas, transacao.fazendaId, "Fazenda"),
    },
    {
      chave: "vendaConjuntaId",
      titulo: "Venda conjunta",
      render: (transacao) =>
        transacao.vendaConjuntaId ? transacao.vendaConjuntaId.slice(0, 8) : "-",
    },
  ];
}

export const filtrosTransacoes: Filtro[] = [
  { nome: "tipo", rotulo: "Tipo", tipo: "select", opcoes: opcoesTipoTransacao },
  { nome: "data_inicio", rotulo: "De", tipo: "data" },
  { nome: "data_fim", rotulo: "Até", tipo: "data" },
];

export const filtrosExtrato: Filtro[] = [
  ...filtrosTransacoes,
  { nome: "venda_conjunta_id", rotulo: "ID da venda conjunta", tipo: "texto" },
];
