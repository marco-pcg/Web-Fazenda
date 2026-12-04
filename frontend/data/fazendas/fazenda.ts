import type { Campo, Valores } from "@/data/formulario";
import { estacoes } from "@/data/culturas/cultura";
import { paraTalhao, type Talhao, type TalhaoApi } from "@/data/talhoes/talhao";
export type Fazenda = {
  id: string;
  nome: string;
  turma_id?: string | null;
  usuario_id?: string | null;
  agua_total: number;
  agua_disponivel: number;
  estacao_atual: string;
  temporada_atual: number;
  recursos?: { area_total: number; area_livre: number };
  talhoes: Talhao[];
};
export type FazendaApi = Omit<Fazenda, "talhoes"> & { talhoes?: TalhaoApi[] };
export function paraFazenda(d: FazendaApi): Fazenda {
  return {
    ...d,
    agua_total: Number(d.agua_total),
    agua_disponivel: Number(d.agua_disponivel),
    temporada_atual: Number(d.temporada_atual),
    talhoes: (d.talhoes ?? []).map(paraTalhao),
  };
}
export const camposFazenda: Campo[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
  { nome: "turma_id", rotulo: "Turma (UUID)", tipo: "uuid" },
  { nome: "usuario_id", rotulo: "Aluno (UUID)", tipo: "uuid" },
  {
    nome: "agua_total",
    rotulo: "Água total",
    tipo: "numero",
    obrigatorio: true,
    min: 1,
  },
  {
    nome: "estacao_atual",
    rotulo: "Estação atual",
    tipo: "select",
    obrigatorio: true,
    opcoes: estacoes,
  },
];
export function paraFazendaPayload(v: Valores) {
  return {
    nome: String(v.nome),
    turma_id: v.turma_id ? String(v.turma_id) : undefined,
    usuario_id: v.usuario_id ? String(v.usuario_id) : undefined,
    agua_total: Number(v.agua_total),
    estacao_atual: String(v.estacao_atual),
  };
}
export function paraValoresFazenda(f: Fazenda): Valores {
  return {
    nome: f.nome,
    turma_id: f.turma_id ?? "",
    usuario_id: f.usuario_id ?? "",
    agua_total: String(f.agua_total),
    estacao_atual: f.estacao_atual,
  };
}
