import {
  House,
  PawPrint,
  Sprout,
  Map,
  Tractor,
  Wheat,
  ClipboardList,
  UserRound,
  Users,
  MailSearch,
  GraduationCap,
  ShieldCheck,
  KeyRound,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

export type ItemMenu = {
  titulo: string;
  href: string;
  icone: LucideIcon;
  permissao?: string;
  grupo: string;
};

export const itensMenu: ItemMenu[] = [
  { titulo: "Início", href: "/", icone: House, grupo: "Geral" },
  {
    titulo: "Espécies",
    href: "/especies",
    icone: PawPrint,
    permissao: "especies:listar",
    grupo: "Animais",
  },
  {
    titulo: "Minha Fazenda",
    href: "/minha-fazenda",
    icone: Tractor,
    permissao: "fazendas:visualizar",
    grupo: "Fazendas",
  },
  {
    titulo: "Culturas",
    href: "/culturas",
    icone: Sprout,
    permissao: "culturas:listar",
    grupo: "Fazendas",
  },
  {
    titulo: "Fazendas",
    href: "/fazendas",
    icone: Tractor,
    permissao: "fazendas:listar",
    grupo: "Fazendas",
  },
  {
    titulo: "Talhões",
    href: "/talhoes",
    icone: Map,
    permissao: "talhoes:listar",
    grupo: "Fazendas",
  },
  {
    titulo: "Plantios",
    href: "/plantios",
    icone: ClipboardList,
    permissao: "plantios:listar",
    grupo: "Fazendas",
  },
  {
    titulo: "Colheitas",
    href: "/colheitas",
    icone: Wheat,
    permissao: "colheitas:listar",
    grupo: "Fazendas",
  },
  {
    titulo: "Meu perfil",
    href: "/meu-perfil",
    icone: UserRound,
    grupo: "Conta",
  },
  {
    titulo: "Controle de acesso",
    href: "/acesso",
    icone: LayoutGrid,
    grupo: "Administração",
  },
  {
    titulo: "Usuários",
    href: "/usuarios",
    icone: Users,
    permissao: "usuarios:listar",
    grupo: "Administração",
  },
  {
    titulo: "Buscar por e-mail",
    href: "/usuarios/buscar-email",
    icone: MailSearch,
    permissao: "usuarios:visualizar",
    grupo: "Administração",
  },
  {
    titulo: "Turmas",
    href: "/turmas",
    icone: GraduationCap,
    permissao: "turmas:listar",
    grupo: "Administração",
  },
  {
    titulo: "Perfis",
    href: "/perfis",
    icone: ShieldCheck,
    permissao: "perfis:listar",
    grupo: "Administração",
  },
  {
    titulo: "Permissões",
    href: "/permissoes",
    icone: KeyRound,
    permissao: "permissoes:listar",
    grupo: "Administração",
  },
];
