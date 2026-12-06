import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import type { Opcao } from "@/data/formulario";
import {
  efeitoEvento,
  opcoesAlvoEvento,
  opcoesStatusEvento,
  opcoesTipoEvento,
  rotuloDe,
  type Evento,
} from "@/data/eventos/evento";

export const statusEvento: MapaStatus = {
  ATIVO: { texto: "Ativo", variante: "default" },
  ENCERRADO: { texto: "Encerrado", variante: "secondary" },
};

export function colunasEventos(temporadas: Record<string, string>): Coluna<Evento>[] {
  return [
    { chave: "tipo", titulo: "Tipo", ordenavel: true, render: (e) => rotuloDe(opcoesTipoEvento, e.tipo) },
    { chave: "alvo", titulo: "Alvo", ordenavel: true, render: (e) => rotuloDe(opcoesAlvoEvento, e.alvo) },
    {
      chave: "multiplicador",
      titulo: "Multiplicador",
      ordenavel: true,
      render: (e) => `× ${e.multiplicador} (${efeitoEvento(e.multiplicador)})`,
    },
    { chave: "temporadaId", titulo: "Temporada", render: (e) => temporadas[e.temporadaId] ?? "-" },
    { chave: "descricao", titulo: "Descrição", render: (e) => e.descricao || "-" },
    {
      chave: "criadoEm",
      titulo: "Criado em",
      ordenavel: true,
      render: (e) => new Date(e.criadoEm).toLocaleString("pt-BR"),
    },
    {
      chave: "status",
      titulo: "Status",
      render: (e) => <StatusBadge status={e.status} mapa={statusEvento} />,
    },
  ];
}

export function filtrosEventos(temporadas: Opcao[]): Filtro[] {
  return [
    { nome: "tipo", rotulo: "Tipo", tipo: "select", opcoes: opcoesTipoEvento },
    { nome: "status", rotulo: "Status", tipo: "select", opcoes: opcoesStatusEvento },
    { nome: "temporada_id", rotulo: "Temporada", tipo: "select", opcoes: temporadas },
  ];
}
