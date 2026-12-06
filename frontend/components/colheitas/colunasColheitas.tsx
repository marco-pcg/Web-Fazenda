import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Colheita } from "@/data/colheitas/colheita";
export const colunasColheitas: Coluna<Colheita>[] = [
  { chave: "cultura_nome", titulo: "Cultura" },
  { chave: "talhao_codigo", titulo: "Talhão" },
  {
    chave: "data_colheita",
    titulo: "Data",
    render: (c) => c.data_colheita.slice(0, 10),
  },
  { chave: "quantidade_colhida", titulo: "Quantidade colhida" },
  { chave: "perda_percentual", titulo: "Perda (%)" },
  {
    chave: "valor_estimado",
    titulo: "Valor estimado",
    render: (c) => `R$ ${c.valor_estimado.toFixed(2)}`,
  },
  {
    chave: "antecipada",
    titulo: "Antecipada",
    render: (c) => (
      <StatusBadge
        status={c.antecipada}
        mapa={{
          true: { texto: "Sim", variante: "destructive" },
          false: { texto: "Não", variante: "outline" },
        }}
      />
    ),
  },
];
export const filtrosColheitas: Filtro[] = [
  { nome: "fazenda_id", rotulo: "Fazenda (UUID)", tipo: "texto" },
  { nome: "cultura_id", rotulo: "Cultura (UUID)", tipo: "texto" },
  { nome: "temporada", rotulo: "Temporada", tipo: "numero" },
  {
    nome: "antecipada",
    rotulo: "Antecipada",
    tipo: "select",
    opcoes: [
      { valor: "true", rotulo: "Sim" },
      { valor: "false", rotulo: "Não" },
    ],
  },
];
