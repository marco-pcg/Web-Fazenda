export type Plantio = {
  id: string;
  talhao_id: string;
  cultura_id: string;
  fazenda_id?: string;
  cultura_nome?: string;
  talhao_codigo?: string;
  quantidade: number;
  area_usada: number;
  agua_usada: number;
  temporada: number;
  data_plantio: string;
  data_prevista_colheita: string;
  penalidade_rotacao: boolean;
  status: string;
  aviso?: string;
};
export type PlantioApi = Omit<
  Plantio,
  "quantidade" | "area_usada" | "agua_usada"
> & {
  quantidade: number | string;
  area_usada: number | string;
  agua_usada: number | string;
};
export function paraPlantio(d: PlantioApi): Plantio {
  return {
    ...d,
    quantidade: Number(d.quantidade),
    area_usada: Number(d.area_usada),
    agua_usada: Number(d.agua_usada),
  };
}
export type PlantioPayload = {
  talhao_id: string;
  cultura_id: string;
  quantidade: number;
};
export function hoje() {
  return new Date().toISOString().slice(0, 10);
}
export function diasPassados(inicio: string, fim = hoje()) {
  return Math.max(
    0,
    Math.floor(
      (Date.parse(fim.slice(0, 10)) - Date.parse(inicio.slice(0, 10))) /
        86400000,
    ),
  );
}
export function calcularPerda(dias: number, crescimento: number) {
  if (dias < crescimento / 2) return 1;
  return Math.max(0, Math.min(1, 1 - dias / crescimento));
}
export function calcularPrevisao(
  quantidade: number,
  valor: number,
  dias: number,
  crescimento: number,
  rotacao: boolean,
) {
  return (
    quantidade *
    valor *
    (1 - calcularPerda(dias, crescimento)) *
    (rotacao ? 0.8 : 1)
  );
}
