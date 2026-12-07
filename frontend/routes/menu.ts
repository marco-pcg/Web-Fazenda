import {
  House,
  PawPrint,
  Sprout,
  Map,
  Tractor,
  Wheat,
  ClipboardList,
  Sun,
  CalendarRange,
  CloudRainWind,
  Beef,
  Milk,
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
    titulo: "Estações",
    href: "/estacoes",
    icone: Sun,
    permissao: "estacoes:listar",
    grupo: "Clima",
  },
  {
    titulo: "Temporadas",
    href: "/temporadas",
    icone: CalendarRange,
    permissao: "temporadas:listar",
    grupo: "Clima",
  },
  {
    titulo: "Eventos climáticos",
    href: "/eventos",
    icone: CloudRainWind,
    permissao: "eventos:listar",
    grupo: "Clima",
  },
  {
    titulo: "Rebanhos",
    href: "/rebanhos",
    icone: Beef,
    permissao: "rebanhos:listar",
    grupo: "Animais",
  },
  {
    titulo: "Produções",
    href: "/producoes",
    icone: Milk,
    permissao: "producoes:listar",
    grupo: "Animais",
  },
];
