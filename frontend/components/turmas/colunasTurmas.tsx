import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { Turma } from "@/data/turmas/turma";

export const colunasTurmas: Coluna<Turma>[] = [
  {
    chave: "codigo",
    titulo: "Código",
    ordenavel: true,
    render: (turma) => <Badge variant="outline">{turma.codigo}</Badge>,
  },
  {
    chave: "nome",
    titulo: "Nome",
    ordenavel: true,
    render: (turma) => (
      <Link
        href={`/turmas/${turma.id}`}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {turma.nome}
      </Link>
    ),
  },
  { chave: "ano", titulo: "Ano", ordenavel: true },
  {
    chave: "professorNome",
    titulo: "Professor",
    ordenavel: true,
    render: (turma) => turma.professorNome || turma.professorId,
  },
  {
    chave: "maxAlunos",
    titulo: "Vagas",
    ordenavel: true,
    render: (turma) => `${turma.maxAlunos} alunos`,
  },
];

export const filtrosTurmas: Filtro[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", placeholder: "Ex.: Agropecuária" },
  { nome: "ano", rotulo: "Ano", tipo: "numero", placeholder: "2026" },
];
