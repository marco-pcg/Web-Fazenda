import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { Fazenda } from "@/data/fazendas/fazenda";
import { estacoes } from "@/data/culturas/cultura";
export const colunasFazendas: Coluna<Fazenda>[] = [
  { chave: "nome", titulo: "Nome" },
  { chave: "agua_total", titulo: "Água total" },
  { chave: "agua_disponivel", titulo: "Água disponível" },
  { chave: "estacao_atual", titulo: "Estação" },
];
export const filtrosFazendas: Filtro[] = [
  { nome: "estacao", rotulo: "Estação", tipo: "select", opcoes: estacoes },
  { nome: "turma_id", rotulo: "Turma (UUID)", tipo: "texto" },
];
