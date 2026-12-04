export type Recomendacao = {
  culturaId: string;
  culturaNome: string;
  quantidade: number;
  areaUsada: number;
  aguaUsada: number;
  valorEstimado: number;
  penalidadeRotacao: boolean;
};
export type Plano = {
  id: string;
  talhaoId: string;
  recomendacao: Recomendacao;
};
export function paraPlano(d: Plano): Plano {
  return {
    ...d,
    recomendacao: {
      ...d.recomendacao,
      quantidade: Number(d.recomendacao.quantidade),
      valorEstimado: Number(d.recomendacao.valorEstimado),
    },
  };
}
