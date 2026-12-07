export type ProducaoApi = {
  id: string;
  rebanho_id: string;
  temporada_id: string;
  produto: string;
  quantidade: number | string;
  fator_aplicado: number | string;
  created_at: string;
};

export type Producao = {
  id: string;
  rebanhoId: string;
  temporadaId: string;
  produto: string;
  quantidade: number;
  fatorAplicado: number;
  criadoEm: string;
};

export function paraProducao(api: ProducaoApi): Producao {
  return {
    id: api.id,
    rebanhoId: api.rebanho_id,
    temporadaId: api.temporada_id,
    produto: api.produto,
    quantidade: Number(api.quantidade),
    fatorAplicado: Number(api.fator_aplicado),
    criadoEm: api.created_at,
  };
}
