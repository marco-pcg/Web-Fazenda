import type { Campo, ErrosFormulario, Opcao, Valores } from "@/data/formulario";

export type NomeEstacao = "PRIMAVERA" | "VERAO" | "OUTONO" | "INVERNO";

export type EstacaoApi = {
  id: string;
  nome: NomeEstacao;
  ordem: number | string;
  fator_produtividade: number | string;
  fator_agua: number | string;
};

export type Estacao = {
  id: string;
  nome: NomeEstacao;
  ordem: number;
  fatorProdutividade: number;
  fatorAgua: number;
};

export type EstacaoPayload = {
  nome: NomeEstacao;
  ordem: number;
  fator_produtividade?: number;
  fator_agua?: number;
};

export const opcoesEstacao: Opcao[] = [
  { valor: "PRIMAVERA", rotulo: "Primavera" },
  { valor: "VERAO", rotulo: "Verão" },
  { valor: "OUTONO", rotulo: "Outono" },
  { valor: "INVERNO", rotulo: "Inverno" },
];

export function nomeDaEstacao(nome: string) {
  return opcoesEstacao.find((opcao) => opcao.valor === nome)?.rotulo ?? nome;
}

export function paraEstacao(api: EstacaoApi): Estacao {
  return {
    id: api.id,
    nome: api.nome,
    ordem: Number(api.ordem),
    fatorProdutividade: Number(api.fator_produtividade),
    fatorAgua: Number(api.fator_agua),
  };
}

function numeroOuNada(valor: Valores[string]) {
  return String(valor ?? "").trim() === "" ? undefined : Number(valor);
}

export function paraEstacaoPayload(valores: Valores): EstacaoPayload {
  return {
    nome: String(valores.nome) as NomeEstacao,
    ordem: Number(valores.ordem),
    fator_produtividade: numeroOuNada(valores.fator_produtividade),
    fator_agua: numeroOuNada(valores.fator_agua),
  };
}

export function validarEstacao(valores: Valores): ErrosFormulario {
  const erros: ErrosFormulario = {};
  const ordem = Number(valores.ordem);
  if (String(valores.ordem ?? "").trim() !== "" && !Number.isInteger(ordem)) {
    erros.ordem = "A ordem deve ser um número inteiro";
  }
  const fatores = [
    ["fator_produtividade", "O fator de produtividade deve ser maior que zero"],
    ["fator_agua", "O fator de água deve ser maior que zero"],
  ];
  for (const [nome, mensagem] of fatores) {
    const fator = numeroOuNada(valores[nome]);
    if (fator !== undefined && !(fator > 0)) erros[nome] = mensagem;
  }
  return erros;
}

export const valoresNovaEstacao: Valores = {
  fator_produtividade: "1",
  fator_agua: "1",
};

export const camposEstacao: Campo[] = [
  {
    nome: "nome",
    rotulo: "Nome",
    tipo: "select",
    obrigatorio: true,
    opcoes: opcoesEstacao,
  },
  { nome: "ordem", rotulo: "Ordem no ciclo", tipo: "numero", obrigatorio: true, min: 1 },
  {
    nome: "fator_produtividade",
    rotulo: "Fator de produtividade",
    tipo: "numero",
    placeholder: "1",
  },
  { nome: "fator_agua", rotulo: "Fator de água", tipo: "numero", placeholder: "1" },
];
