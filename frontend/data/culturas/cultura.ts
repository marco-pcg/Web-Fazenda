import type { Campo, Valores } from "@/data/formulario";

export const estacoes = ["primavera", "verao", "outono", "inverno"].map(
  (valor, i) => ({
    valor,
    rotulo: ["Primavera", "Verão", "Outono", "Inverno"][i],
  }),
);
export type Cultura = {
  id: string;
  nome: string;
  estacoes: string[];
  area_por_unidade: number;
  agua_por_unidade: number;
  dias_crescimento: number;
  rendimento_por_unidade: number;
  valor_por_unidade: number;
};
export type CulturaApi = Omit<
  Cultura,
  "rendimento_por_unidade" | "valor_por_unidade"
> & {
  rendimento_por_unidade: number | string;
  valor_por_unidade: number | string;
};
export function paraCultura(dados: CulturaApi): Cultura {
  return {
    ...dados,
    rendimento_por_unidade: Number(dados.rendimento_por_unidade),
    valor_por_unidade: Number(dados.valor_por_unidade),
  };
}
export const camposCultura: Campo[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
  {
    nome: "estacoes",
    rotulo: "Estações permitidas",
    tipo: "multiselect",
    opcoes: estacoes,
  },
  ...[
    ["area_por_unidade", "Área por unidade"],
    ["agua_por_unidade", "Água por unidade"],
    ["dias_crescimento", "Dias de crescimento"],
  ].map(([nome, rotulo]): Campo => ({
    nome,
    rotulo,
    tipo: "numero",
    obrigatorio: true,
    min: 1,
  })),
  {
    nome: "rendimento_por_unidade",
    rotulo: "Rendimento por unidade",
    tipo: "numero",
    obrigatorio: true,
  },
  {
    nome: "valor_por_unidade",
    rotulo: "Valor por unidade",
    tipo: "numero",
    obrigatorio: true,
  },
];
export function paraCulturaPayload(v: Valores) {
  return {
    nome: String(v.nome),
    estacoes: v.estacoes as string[],
    area_por_unidade: Number(v.area_por_unidade),
    agua_por_unidade: Number(v.agua_por_unidade),
    dias_crescimento: Number(v.dias_crescimento),
    rendimento_por_unidade: Number(v.rendimento_por_unidade),
    valor_por_unidade: Number(v.valor_por_unidade),
  };
}
export function paraValoresCultura(c: Cultura): Valores {
  return Object.fromEntries(
    camposCultura.map(({ nome }) => [
      nome,
      nome === "estacoes" ? c.estacoes : String(c[nome as keyof Cultura]),
    ]),
  );
}
