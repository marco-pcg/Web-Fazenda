import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import type { Plantio } from "@/data/plantios/plantio";
const estados: MapaStatus = {
  em_crescimento: { texto: "Em crescimento", variante: "secondary" },
  pronto: { texto: "Pronto", variante: "default" },
  colhido: { texto: "Colhido", variante: "outline" },
};
export const colunasPlantios: Coluna<Plantio>[] = [
  { chave: "cultura_nome", titulo: "Cultura" },
  { chave: "talhao_codigo", titulo: "Talhão" },
  { chave: "quantidade", titulo: "Quantidade" },
  {
    chave: "data_prevista_colheita",
    titulo: "Colheita prevista",
    render: (p) => p.data_prevista_colheita.slice(0, 10),
  },
  {
    chave: "status",
    titulo: "Estado",
    render: (p) => <StatusBadge status={p.status} mapa={estados} />,
  },
  {
    chave: "penalidade_rotacao",
    titulo: "Rotação",
    render: (p) => (p.penalidade_rotacao ? "-20%" : "Sem penalidade"),
  },
];
export const filtrosPlantios: Filtro[] = [
  { nome: "fazenda_id", rotulo: "Fazenda (UUID)", tipo: "texto" },
  { nome: "cultura_id", rotulo: "Cultura (UUID)", tipo: "texto" },
  { nome: "temporada", rotulo: "Temporada", tipo: "numero" },
  {
    nome: "status",
    rotulo: "Estado",
    tipo: "select",
    opcoes: Object.entries(estados).map(([valor, e]) => ({
      valor,
      rotulo: e.texto,
    })),
  },
];
