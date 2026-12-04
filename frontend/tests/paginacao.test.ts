import { describe, expect, it } from "vitest";
import { normalizarPagina } from "@/data/paginacao";

describe("normalizarPagina", () => {
  it("aceita uma lista simples", () => {
    expect(normalizarPagina([1, 2, 3], 1, 2)).toEqual({
      itens: [1, 2, 3],
      pagina: 1,
      limite: 2,
      total: 3,
      totalPaginas: 2,
    });
  });

  it("aceita resposta no formato { data, meta }", () => {
    const resposta = {
      data: ["a"],
      meta: { page: 2, limit: 10, total: 11, totalPages: 2 },
    };
    expect(normalizarPagina(resposta, 1, 10)).toEqual({
      itens: ["a"],
      pagina: 2,
      limite: 10,
      total: 11,
      totalPaginas: 2,
    });
  });

  it("aceita resposta no formato { dados, total } usando os parâmetros como padrão", () => {
    expect(normalizarPagina({ dados: ["a", "b"], total: 25 }, 3, 10)).toEqual({
      itens: ["a", "b"],
      pagina: 3,
      limite: 10,
      total: 25,
      totalPaginas: 3,
    });
  });

  it("garante pelo menos uma página quando não há registros", () => {
    expect(normalizarPagina([], 1, 10).totalPaginas).toBe(1);
    expect(
      normalizarPagina({ data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }, 1, 10)
        .totalPaginas,
    ).toBe(1);
  });
});
