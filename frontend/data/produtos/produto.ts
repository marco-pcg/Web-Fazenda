import type { Campo, ErrosFormulario, Valores } from "@/data/formulario";
import { casasDecimais } from "@/data/moeda";

export type ProdutoApi = {
  id: string;
  nome: string;
  unidade: string;
  chave_estoque: string;
  preco_base: number | string;
  sensibilidade: number | string;
  ativo: boolean;
};

export type Produto = {
  id: string;
  nome: string;
  unidade: string;
  chaveEstoque: string;
  precoBase: number;
  sensibilidade: number;
  ativo: boolean;
};

export type ProdutoPayload = Partial<Omit<ProdutoApi, "id">>;

export function paraProduto(api: ProdutoApi): Produto {
  return {
    id: api.id,
    nome: api.nome,
    unidade: api.unidade,
    chaveEstoque: api.chave_estoque,
    precoBase: Number(api.preco_base),
    sensibilidade: Number(api.sensibilidade),
    ativo: api.ativo,
  };
}

export function paraProdutoPayload(valores: Valores, editando: boolean): ProdutoPayload {
  const payload: ProdutoPayload = {
    nome: String(valores.nome).trim(),
    unidade: String(valores.unidade).trim(),
    preco_base: Number(valores.preco_base),
    sensibilidade: Number(valores.sensibilidade),
  };
  if (editando) {
    payload.ativo = valores.ativo === true;
  } else {
    payload.chave_estoque = String(valores.chave_estoque).trim();
  }
  return payload;
}

export function paraValoresProduto(produto: Produto): Valores {
  return {
    nome: produto.nome,
    unidade: produto.unidade,
    preco_base: String(produto.precoBase),
    sensibilidade: String(produto.sensibilidade),
    ativo: produto.ativo,
  };
}

export const camposNovoProduto: Campo[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true, min: 2, max: 80 },
  {
    nome: "unidade",
    rotulo: "Unidade",
    tipo: "texto",
    obrigatorio: true,
    min: 1,
    max: 20,
    placeholder: "kg",
  },
  {
    nome: "chave_estoque",
    rotulo: "Chave de estoque",
    tipo: "texto",
    obrigatorio: true,
    min: 3,
    max: 120,
    placeholder: "cultura:<id da cultura> ou o nome do produto animal",
  },
  { nome: "preco_base", rotulo: "Preço base (R$)", tipo: "numero", obrigatorio: true, min: 0.01 },
  { nome: "sensibilidade", rotulo: "Sensibilidade", tipo: "numero", obrigatorio: true, min: 0 },
];

export const camposEditarProduto: Campo[] = [
  ...camposNovoProduto.filter((campo) => campo.nome !== "chave_estoque"),
  { nome: "ativo", rotulo: "Ativo", tipo: "checkbox" },
];

export function validarProduto(valores: Valores): ErrosFormulario {
  const erros: ErrosFormulario = {};
  if (casasDecimais(String(valores.preco_base ?? "")) > 2) {
    erros.preco_base = "Preço base aceita no máximo 2 casas decimais";
  }
  if (casasDecimais(String(valores.sensibilidade ?? "")) > 6) {
    erros.sensibilidade = "Sensibilidade aceita no máximo 6 casas decimais";
  }
  return erros;
}
