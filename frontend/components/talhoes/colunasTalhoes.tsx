import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { Talhao } from "@/data/talhoes/talhao";
export const colunasTalhoes: Coluna<Talhao>[] = [
  { chave: "codigo", titulo: "Código" },
  { chave: "fazenda_id", titulo: "Fazenda" },
  { chave: "area", titulo: "Área" },
  { chave: "status", titulo: "Estado" },
];
export const filtrosTalhoes: Filtro[] = [
  { nome: "fazenda_id", rotulo: "Fazenda (UUID)", tipo: "texto" },
  {
    nome: "status",
    rotulo: "Estado",
    tipo: "select",
    opcoes: [
      { valor: "livre", rotulo: "Livre" },
      { valor: "plantado", rotulo: "Plantado" },
    ],
  },
];
