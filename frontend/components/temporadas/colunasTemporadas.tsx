import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import { TemporadaStepper } from "./TemporadaStepper";
import type { Opcao } from "@/data/formulario";
import {
  formatarData,
  opcoesStatusTemporada,
  type Temporada,
} from "@/data/temporadas/temporada";

export const statusTemporada: MapaStatus = {
  PLANEJADA: { texto: "Planejada", variante: "outline" },
  PROCESSANDO: { texto: "Processando", variante: "secondary" },
  ATIVA: { texto: "Ativa", variante: "default" },
  ENCERRADA: { texto: "Encerrada", variante: "secondary" },
};

type OpcoesColunas = {
  turmas: Record<string, string>;
  estacoes: Record<string, string>;
  avancandoId?: string;
  onAvancar?: (temporada: Temporada) => void;
};

export function colunasTemporadas({
  turmas,
  estacoes,
  avancandoId,
  onAvancar,
}: OpcoesColunas): Coluna<Temporada>[] {
  return [
    { chave: "numero", titulo: "Nº", ordenavel: true },
    { chave: "nome", titulo: "Nome", ordenavel: true },
    { chave: "turmaId", titulo: "Turma", render: (t) => turmas[t.turmaId] ?? "-" },
    { chave: "estacaoId", titulo: "Estação", render: (t) => estacoes[t.estacaoId] ?? "-" },
    {
      chave: "status",
      titulo: "Status",
      render: (t) => <StatusBadge status={t.status} mapa={statusTemporada} />,
    },
    {
      chave: "periodo",
      titulo: "Período",
      render: (t) => `${formatarData(t.dataInicio)} a ${formatarData(t.dataFim)}`,
    },
    {
      chave: "ciclo",
      titulo: "Ciclo",
      render: (t) => (
        <TemporadaStepper
          status={t.status}
          avancando={avancandoId === t.id}
          onAvancar={onAvancar ? () => onAvancar(t) : undefined}
        />
      ),
    },
  ];
}

export function filtrosTemporadas(turmas: Opcao[]): Filtro[] {
  return [
    { nome: "turma_id", rotulo: "Turma", tipo: "select", opcoes: turmas },
    { nome: "status", rotulo: "Status", tipo: "select", opcoes: opcoesStatusTemporada },
  ];
}
