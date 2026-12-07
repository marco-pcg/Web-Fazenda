import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import type { Permissao } from "@/data/permissoes/permissao";

export const colunasPermissoes: Coluna<Permissao>[] = [
  {
    chave: "nome",
    titulo: "Nome",
    ordenavel: true,
    render: (permissao) => (
      <Link
        href={`/permissoes/${permissao.id}`}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {permissao.nome}
      </Link>
    ),
  },
  {
    chave: "modulo",
    titulo: "Módulo",
    ordenavel: true,
    render: (permissao) => <Badge variant="secondary">{permissao.modulo}</Badge>,
  },
  {
    chave: "acao",
    titulo: "Ação",
    ordenavel: true,
    render: (permissao) => <Badge variant="outline">{permissao.acao}</Badge>,
  },
  {
    chave: "descricao",
    titulo: "Descrição",
    render: (permissao) => permissao.descricao || "-",
  },
];

export const filtrosPermissoes: Filtro[] = [
  { nome: "modulo", rotulo: "Módulo", tipo: "texto", placeholder: "Ex.: usuarios" },
  { nome: "acao", rotulo: "Ação", tipo: "texto", placeholder: "Ex.: listar" },
];
