import type { Opcao } from "@/data/formulario";

export type TurmaApi = {
  id: string;
  codigo: string;
  nome: string;
  ano: number;
};

export type Turma = {
  id: string;
  codigo: string;
  nome: string;
  ano: number;
};

export function paraTurma(api: TurmaApi): Turma {
  return { id: api.id, codigo: api.codigo, nome: api.nome, ano: Number(api.ano) };
}

export function opcoesTurma(turmas: Turma[]): Opcao[] {
  return turmas.map((turma) => ({
    valor: turma.id,
    rotulo: `${turma.codigo} - ${turma.nome}`,
  }));
}
