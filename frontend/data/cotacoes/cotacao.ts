import { arredondarCentavos } from "@/data/moeda";
import type { Produto } from "@/data/produtos/produto";

export type CotacaoApi = {
  id: string;
  produto_id: string;
  turma_id: string;
  temporada: number | string;
  quantidade_vendida: number | string;
  preco_atual: number | string;
  updated_at?: string;
};

export type Cotacao = {
  id: string;
  produtoId: string;
  turmaId: string;
  temporada: number;
  quantidadeVendida: number;
  precoAtual: number;
  atualizadoEm: string | null;
};

export type CotacaoProduto = {
  produtoId: string;
  nome: string;
  unidade: string;
  precoBase: number;
  sensibilidade: number;
  quantidadeVendida: number;
  precoAtual: number;
};

type PontoCurva = {
  quantidade: number;
  preco: number;
};

export function paraCotacao(api: CotacaoApi): Cotacao {
  return {
    id: api.id,
    produtoId: api.produto_id,
    turmaId: api.turma_id,
    temporada: Number(api.temporada),
    quantidadeVendida: Number(api.quantidade_vendida),
    precoAtual: Number(api.preco_atual),
    atualizadoEm: api.updated_at ?? null,
  };
}

export function calcularPreco(
  precoBase: number,
  sensibilidade: number,
  quantidadeVendida: number,
) {
  const bruto = precoBase / (1 + sensibilidade * quantidadeVendida);
  return Math.max(0.01, arredondarCentavos(bruto));
}

export function montarCotacoesProdutos(
  produtos: Produto[],
  cotacoes: Cotacao[],
): CotacaoProduto[] {
  return produtos
    .filter((produto) => produto.ativo)
    .map((produto) => {
      const cotacao = cotacoes.find((item) => item.produtoId === produto.id);
      const quantidadeVendida = cotacao?.quantidadeVendida ?? 0;
      return {
        produtoId: produto.id,
        nome: produto.nome,
        unidade: produto.unidade,
        precoBase: produto.precoBase,
        sensibilidade: produto.sensibilidade,
        quantidadeVendida,
        precoAtual:
          cotacao?.precoAtual ??
          calcularPreco(produto.precoBase, produto.sensibilidade, quantidadeVendida),
      };
    });
}

export function limiteCurva(sensibilidade: number, quantidadeVendida: number) {
  const base = sensibilidade > 0 ? 3 / sensibilidade : 100;
  return Math.max(base, quantidadeVendida * 1.5, 1);
}

export function pontosCurva(
  precoBase: number,
  sensibilidade: number,
  limite: number,
  quantidadePontos = 40,
): PontoCurva[] {
  return Array.from({ length: quantidadePontos + 1 }, (_, indice) => {
    const quantidade = (limite * indice) / quantidadePontos;
    return { quantidade, preco: precoBase / (1 + sensibilidade * quantidade) };
  });
}
