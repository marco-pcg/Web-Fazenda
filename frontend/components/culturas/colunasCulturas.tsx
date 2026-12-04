import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { Cultura } from "@/data/culturas/cultura";
import { estacoes } from "@/data/culturas/cultura";
export const colunasCulturas: Coluna<Cultura>[] = [
  { chave: "nome", titulo: "Nome" },
  { chave: "dias_crescimento", titulo: "Crescimento (dias)" },
  { chave: "area_por_unidade", titulo: "Área/un." },
  { chave: "agua_por_unidade", titulo: "Água/un." },
  { chave: "valor_por_unidade", titulo: "Valor/un." },
];
colunasCulturas.push({
  chave: "estacoes",
  titulo: "Estações",
  render: (c) => c.estacoes.join(", "),
});
export const filtrosCulturas: Filtro[] = [
  { nome: "estacao", rotulo: "Estação", tipo: "select", opcoes: estacoes },
  { nome: "dias_maximo", rotulo: "Dias no máximo", tipo: "numero" },
];
