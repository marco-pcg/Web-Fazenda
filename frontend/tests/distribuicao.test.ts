import { describe, expect, it } from "vitest";
import { calcularDistribuicao } from "@/data/cooperativa/distribuicao";

function somaDasParcelas(parcelas: { centavos: number }[]) {
  return parcelas.reduce((soma, parcela) => soma + parcela.centavos, 0);
}

describe("calcularDistribuicao", () => {
  it("retém 5% e preserva cada centavo do valor líquido", () => {
    const resultado = calcularDistribuicao(100.01, [
      { id: "a", quantidade: 1 },
      { id: "b", quantidade: 1 },
      { id: "c", quantidade: 1 },
    ]);

    expect(resultado.brutoCentavos).toBe(10001);
    expect(resultado.taxaCentavos).toBe(500);
    expect(resultado.liquidoCentavos).toBe(9501);
    expect(somaDasParcelas(resultado.parcelas)).toBe(9501);
    expect(resultado.parcelas.map((parcela) => parcela.centavos)).toEqual([3167, 3167, 3167]);
  });

  it("divide o líquido proporcionalmente à quantidade de cada fazenda", () => {
    const resultado = calcularDistribuicao(200, [
      { id: "a", quantidade: 30 },
      { id: "b", quantidade: 70 },
    ]);

    expect(resultado.taxaCentavos).toBe(1000);
    expect(resultado.liquidoCentavos).toBe(19000);
    expect(resultado.parcelas).toEqual([
      { id: "a", centavos: 5700 },
      { id: "b", centavos: 13300 },
    ]);
  });

  it("reparte os centavos que sobram de forma determinística, igual ao backend", () => {
    const resultado = calcularDistribuicao(0.05, [
      { id: "b", quantidade: 1 },
      { id: "a", quantidade: 1 },
      { id: "c", quantidade: 1 },
    ]);

    expect(resultado.taxaCentavos).toBe(0);
    const porId = Object.fromEntries(resultado.parcelas.map((item) => [item.id, item.centavos]));
    expect(porId).toEqual({ a: 2, b: 2, c: 1 });
    expect(somaDasParcelas(resultado.parcelas)).toBe(5);
  });

  it("mantém a ordem das contribuições recebidas", () => {
    const resultado = calcularDistribuicao(10, [
      { id: "z", quantidade: 1 },
      { id: "a", quantidade: 3 },
    ]);

    expect(resultado.parcelas.map((item) => item.id)).toEqual(["z", "a"]);
    expect(somaDasParcelas(resultado.parcelas)).toBe(resultado.liquidoCentavos);
  });

  it("não gera parcelas quando não há contribuições", () => {
    const resultado = calcularDistribuicao(50, []);

    expect(resultado.parcelas).toEqual([]);
    expect(resultado.taxaCentavos).toBe(250);
  });
});
