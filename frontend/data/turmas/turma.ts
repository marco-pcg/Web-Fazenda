import type { Campo, Opcao, Valores } from "@/data/formulario";

export type AlunoTurmaApi = {
  id: string;
  nome: string;
  email: string;
  matriculado_em?: string;
};

export type TurmaApi = {
  id: string;
  codigo: string;
  nome: string;
  ano: number | string;
  max_alunos?: number | string | null;
  professor_id?: string;
  professor_nome?: string | null;
  professor_email?: string | null;
  alunos?: AlunoTurmaApi[];
  total_alunos?: number | string;
};

export type AlunoTurma = {
  id: string;
  nome: string;
  email: string;
  matriculadoEm: string;
};

export type Turma = {
  id: string;
  codigo: string;
  nome: string;
  ano: number;
  maxAlunos: number;
  professorId: string;
  professorNome: string;
};

export type TurmaDetalhe = Turma & {
  professorEmail: string;
  alunos: AlunoTurma[];
  totalAlunos: number;
};

export type TurmaPayload = {
  codigo: string;
  nome: string;
  ano: number;
  max_alunos: number;
  professor_id: string;
};

export function paraTurma(api: TurmaApi): Turma {
  return {
    id: api.id,
    codigo: api.codigo,
    nome: api.nome,
    ano: Number(api.ano),
    maxAlunos: Number(api.max_alunos ?? 40),
    professorId: api.professor_id ?? "",
    professorNome: api.professor_nome ?? "",
  };
}

export function paraTurmaDetalhe(api: TurmaApi): TurmaDetalhe {
  const alunos = (api.alunos ?? []).map((aluno) => ({
    id: aluno.id,
    nome: aluno.nome,
    email: aluno.email,
    matriculadoEm: aluno.matriculado_em ?? "",
  }));

  return {
    ...paraTurma(api),
    professorEmail: api.professor_email ?? "",
    alunos,
    totalAlunos: Number(api.total_alunos ?? alunos.length),
  };
}

export function opcoesTurma(turmas: Turma[]): Opcao[] {
  return turmas.map((turma) => ({
    valor: turma.id,
    rotulo: `${turma.codigo} - ${turma.nome}`,
  }));
}

export function paraTurmaPayload(valores: Valores): TurmaPayload {
  return {
    codigo: String(valores.codigo).trim().toUpperCase(),
    nome: String(valores.nome).trim(),
    ano: Math.trunc(Number(valores.ano)),
    max_alunos: Math.trunc(Number(valores.max_alunos)),
    professor_id: String(valores.professor_id).trim(),
  };
}

export function paraValoresTurma(turma: Turma): Valores {
  return {
    codigo: turma.codigo,
    nome: turma.nome,
    ano: String(turma.ano),
    max_alunos: String(turma.maxAlunos),
    professor_id: turma.professorId,
  };
}

export const valoresNovaTurma: Valores = {
  codigo: "",
  nome: "",
  ano: String(new Date().getFullYear()),
  max_alunos: "40",
  professor_id: "",
};

export const camposTurma: Campo[] = [
  {
    nome: "codigo",
    rotulo: "Código (4 caracteres)",
    tipo: "texto",
    obrigatorio: true,
    min: 4,
    max: 4,
    placeholder: "3A01",
  },
  {
    nome: "nome",
    rotulo: "Nome",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "3º Ano A - Agropecuária",
  },
  {
    nome: "ano",
    rotulo: "Ano letivo",
    tipo: "numero",
    obrigatorio: true,
    min: 2000,
    max: 2100,
  },
  {
    nome: "max_alunos",
    rotulo: "Máximo de alunos",
    tipo: "numero",
    obrigatorio: true,
    min: 1,
  },
  {
    nome: "professor_id",
    rotulo: "ID do professor (UUID)",
    tipo: "uuid",
    obrigatorio: true,
    placeholder: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
  },
];