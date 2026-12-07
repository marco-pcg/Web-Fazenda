import Link from "next/link";
import type { Coluna } from "@/components/shared/DataTable";
import type { Filtro } from "@/components/shared/FilterBar";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import type { Perfil } from "@/data/perfis/perfil";

export const statusPerfil: MapaStatus = {
  true: { texto: "Ativo", variante: "default" },
  false: { texto: "Inativo", variante: "secondary" },
};

export const colunasPerfis: Coluna<Perfil>[] = [
  {
    chave: "nome",
    titulo: "Nome",
    ordenavel: true,
    render: (perfil) => (
      <Link
        href={`/perfis/${perfil.id}`}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {perfil.nome}
      </Link>
    ),
  },
  {
    chave: "ativo",
    titulo: "Status",
    ordenavel: true,
    render: (perfil) => <StatusBadge status={perfil.ativo} mapa={statusPerfil} />,
  },
];

export const filtrosPerfis: Filtro[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", placeholder: "Ex.: professor" },
  {
    nome: "ativo",
    rotulo: "Status",
    tipo: "select",
    opcoes: [
      { valor: "true", rotulo: "Ativo" },
      { valor: "false", rotulo: "Inativo" },
    ],
  },
];
