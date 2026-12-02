import { House, PawPrint, type LucideIcon } from "lucide-react";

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
];
