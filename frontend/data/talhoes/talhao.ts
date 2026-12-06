import type { Campo, Valores } from "@/data/formulario";
export type Talhao = {
  id: string;
  fazenda_id: string;
  codigo: string;
  area: number;
  status: string;
};
export type TalhaoApi = Omit<Talhao, "area"> & { area: number | string };
export function paraTalhao(d: TalhaoApi): Talhao {
  return { ...d, area: Number(d.area) };
}
export const camposTalhao: Campo[] = [
  {
    nome: "fazenda_id",
    rotulo: "Fazenda (UUID)",
    tipo: "uuid",
    obrigatorio: true,
  },
  {
    nome: "codigo",
    rotulo: "Código (A1, B2...)",
    tipo: "texto",
    obrigatorio: true,
  },
  { nome: "area", rotulo: "Área", tipo: "numero", obrigatorio: true, min: 1 },
];
export function paraTalhaoPayload(v: Valores) {
  return {
    fazenda_id: String(v.fazenda_id),
    codigo: String(v.codigo),
    area: Number(v.area),
  };
}
export function paraValoresTalhao(t: Talhao): Valores {
  return { fazenda_id: t.fazenda_id, codigo: t.codigo, area: String(t.area) };
}
