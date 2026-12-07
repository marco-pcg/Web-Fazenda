import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { UsuarioSistema } from "@/data/usuarios/usuario";

export const colunasUsuarios: Coluna<UsuarioSistema>[] = [
  {
    chave: "nome",
    titulo: "Nome",
    ordenavel: true,
    render: (usuario) => (
      <Link
        href={`/usuarios/${usuario.id}`}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {usuario.nome}
      </Link>
    ),
  },
  { chave: "email", titulo: "E-mail", ordenavel: true },
  {
    chave: "perfilNome",
    titulo: "Perfil",
    ordenavel: true,
    render: (usuario) =>
      usuario.perfilNome ? <Badge variant="secondary">{usuario.perfilNome}</Badge> : "-",
  },
  {
    chave: "turmaNome",
    titulo: "Turma",
    ordenavel: true,
    render: (usuario) => usuario.turmaNome || "-",
  },
];

export const filtrosUsuarios: Filtro[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", placeholder: "Ex.: Ana" },
  { nome: "perfil", rotulo: "Perfil", tipo: "texto", placeholder: "Ex.: aluno" },
];
