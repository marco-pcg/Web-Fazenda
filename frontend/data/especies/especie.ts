import type { Campo, Valores } from "@/data/formulario";

export type EspecieApi = {
  id: string;
  nome: string;
  produto: string;
  unidade_produto: string;
  consumo_racao_por_animal: number | string;
  producao_por_animal: number | string;
  preco_base: number | string;
  taxa_crescimento: number | string;
  ativo: boolean;
};

export type Especie = {
  id: string;
  nome: string;
  produto: string;
  unidade: string;
  consumoRacao: number;
  producao: number;
  precoBase: number;
  taxaCrescimento: number;
  ativo: boolean;
};

export type EspeciePayload = Partial<Omit<EspecieApi, "id">>;

export function paraEspecie(api: EspecieApi): Especie {
  return {
    id: api.id,
    nome: api.nome,
    produto: api.produto,
    unidade: api.unidade_produto,
    consumoRacao: Number(api.consumo_racao_por_animal),
    producao: Number(api.producao_por_animal),
    precoBase: Number(api.preco_base),
    taxaCrescimento: Number(api.taxa_crescimento),
    ativo: api.ativo,
  };
}

export function paraEspeciePayload(valores: Valores): EspeciePayload {
  return {
    nome: String(valores.nome).trim(),
    produto: String(valores.produto).trim(),
    unidade_produto: String(valores.unidade_produto).trim(),
    consumo_racao_por_animal: Number(valores.consumo_racao_por_animal),
    producao_por_animal: Number(valores.producao_por_animal),
    preco_base: Number(valores.preco_base),
    taxa_crescimento: Number(valores.taxa_crescimento),
    ativo: valores.ativo === true,
  };
}

export function paraValoresEspecie(especie: Especie): Valores {
  return {
    nome: especie.nome,
    produto: especie.produto,
    unidade_produto: especie.unidade,
    consumo_racao_por_animal: String(especie.consumoRacao),
    producao_por_animal: String(especie.producao),
    preco_base: String(especie.precoBase),
    taxa_crescimento: String(especie.taxaCrescimento),
    ativo: especie.ativo,
  };
}

export const valoresNovaEspecie: Valores = { ativo: true };

export const camposEspecie: Campo[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true, min: 2, max: 60 },
  { nome: "produto", rotulo: "Produto", tipo: "texto", obrigatorio: true, placeholder: "leite" },
  {
    nome: "unidade_produto",
    rotulo: "Unidade do produto",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "litro",
  },
  {
    nome: "consumo_racao_por_animal",
    rotulo: "Consumo de ração por animal",
    tipo: "numero",
    obrigatorio: true,
    min: 0,
  },
  {
    nome: "producao_por_animal",
    rotulo: "Produção por animal",
    tipo: "numero",
    obrigatorio: true,
    min: 0,
  },
  { nome: "preco_base", rotulo: "Preço base", tipo: "numero", obrigatorio: true, min: 0 },
  {
    nome: "taxa_crescimento",
    rotulo: "Taxa de crescimento (0 a 1)",
    tipo: "numero",
    obrigatorio: true,
    min: 0,
    max: 1,
  },
  { nome: "ativo", rotulo: "Ativa", tipo: "checkbox" },
];
