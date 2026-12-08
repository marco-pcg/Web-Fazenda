import { describe, expect, it } from "vitest";
import {
  calcularPreco,
  limiteCurva,
  montarCotacoesProdutos,
  pontosCurva,
  type Cotacao,
} from "@/data/cotacoes/cotacao";
import type { Produto } from "@/data/produtos/produto";

const milho: Produto = {
  id: "p1",
  nome: "Milho",
  unidade: "kg",
  chaveEstoque: "cultura:milho",
  precoBase: 10,
  sensibilidade: 0.01,
  ativo: true,
};

const feijao: Produto = { ...milho, id: "p2", nome: "Feijão", precoBase: 8, ativo: false };

const cotacaoMilho: Cotacao = {
  id: "c1",
  produtoId: "p1",
  turmaId: "t1",
  temporada: 1,
  quantidadeVendida: 100,
  precoAtual: 5,
  atualizadoEm: null,
};

describe("calcularPreco", () => {
  it("usa preço base ÷ (1 + sensibilidade × quantidade vendida)", () => {
    expect(calcularPreco(10, 0.01, 0)).toBe(10);
    expect(calcularPreco(10, 0.01, 100)).toBe(5);
    expect(calcularPreco(10, 0.01, 10)).toBe(9.09);
  });

  it("nunca fica abaixo de um centavo", () => {
    expect(calcularPreco(1, 1000, 1_000_000)).toBe(0.01);
  });

  it("mantém o preço base quando a sensibilidade é zero", () => {
    expect(calcularPreco(10, 0, 5000)).toBe(10);
  });
});

describe("montarCotacoesProdutos", () => {
  it("usa a cotação existente e calcula o preço quando ainda não há cotação", () => {
    const outro: Produto = { ...milho, id: "p3", nome: "Alface", precoBase: 5 };
    const resultado = montarCotacoesProdutos([milho, outro], [cotacaoMilho]);

    expect(resultado).toHaveLength(2);
    expect(resultado[0]).toMatchObject({ nome: "Milho", quantidadeVendida: 100, precoAtual: 5 });
    expect(resultado[1]).toMatchObject({ nome: "Alface", quantidadeVendida: 0, precoAtual: 5 });
  });

  it("ignora produtos inativos", () => {
    const resultado = montarCotacoesProdutos([milho, feijao], []);

    expect(resultado.map((item) => item.nome)).toEqual(["Milho"]);
  });
});

describe("curva de preço", () => {
  it("começa no preço base e cai conforme a quantidade vendida", () => {
    const limite = limiteCurva(0.01, 0);
    const pontos = pontosCurva(10, 0.01, limite);

    expect(pontos[0]).toEqual({ quantidade: 0, preco: 10 });
    expect(pontos[pontos.length - 1].quantidade).toBeCloseTo(limite);
    expect(pontos[pontos.length - 1].preco).toBeLessThan(pontos[0].preco);
  });

  it("amplia o limite do eixo quando a quantidade vendida é grande", () => {
    expect(limiteCurva(0.01, 1000)).toBe(1500);
    expect(limiteCurva(0, 0)).toBe(100);
  });
});
