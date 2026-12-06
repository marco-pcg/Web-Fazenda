export type Colheita = {
  id: string;
  plantio_id: string;
  cultura_nome?: string;
  talhao_codigo?: string;
  fazenda_id?: string;
  temporada?: number;
  quantidade_plantada?: number;
  data_colheita: string;
  antecipada: boolean;
  perda_percentual: number;
  quantidade_colhida: number;
  valor_estimado: number;
};
export type ColheitaApi = Omit<
  Colheita,
  "perda_percentual" | "quantidade_colhida" | "valor_estimado"
> & {
  perda_percentual: number | string;
  quantidade_colhida: number | string;
  valor_estimado: number | string;
};
export function paraColheita(d: ColheitaApi): Colheita {
  return {
    ...d,
    perda_percentual: Number(d.perda_percentual),
    quantidade_colhida: Number(d.quantidade_colhida),
    valor_estimado: Number(d.valor_estimado),
  };
}
