import { describe, expect, it } from "vitest";
import type { ItemEstoque } from "@/data/estoque/estoque";
import {
  paraOrdem,
  podeCancelarOrdem,
  podeComprarOrdem,
  validarVenda,
  type Ordem,
  type OrdemApi,
} from "@/data/ordens/ordem";

const estoque: ItemEstoque[] = [
  {
    id: "f1:cultura:milho",
    fazendaId: "f1",
    produtoId: "p1",
    produto: "Milho",
    chave: "cultura:milho",
    quantidade: 50,
    racao: 0,
  },
];

const ordemApi: OrdemApi = {
  id: "o1",
  tipo: "VENDA",
  modalidade: "AVULSA",
  status: "ABERTA",
  produto_id: "p1",
  usuario_id: "u1",
  fazenda_id: "f1",
  venda_conjunta_id: null,
  temporada: 1,
  quantidade: "12.5000",
  preco_unitario: null,
  valor_total: null,
};

const ordem: Ordem = paraOrdem(ordemApi);

describe("paraOrdem", () => {
  it("converte números enviados como texto", () => {
    expect(ordem.quantidade).toBe(12.5);
    expect(ordem.precoUnitario).toBeNull();
    expect(paraOrdem({ ...ordemApi, valor_total: "99.90" }).valorTotal).toBe(99.9);
  });
});

describe("validarVenda", () => {
  it("recusa quantidade acima do saldo em estoque", () => {
    const erros = validarVenda({ fazenda_id: "f1", produto_id: "p1", quantidade: "51" }, estoque);

    expect(erros.quantidade).toMatch(/acima do saldo/);
  });

  it("aceita quantidade igual ao saldo", () => {
    expect(validarVenda({ fazenda_id: "f1", produto_id: "p1", quantidade: "50" }, estoque)).toEqual(
      {},
    );
  });

  it("recusa mais de 4 casas decimais", () => {
    const erros = validarVenda({ fazenda_id: "f1", produto_id: "p1", quantidade: "1.12345" }, estoque);

    expect(erros.quantidade).toMatch(/4 casas/);
  });

  it("não compara com o saldo antes de escolher fazenda e produto", () => {
    expect(validarVenda({ fazenda_id: "", produto_id: "", quantidade: "9999" }, estoque)).toEqual(
      {},
    );
  });
});

describe("permissões sobre a ordem", () => {
  it("só o dono ou o admin cancela oferta avulsa aberta", () => {
    expect(podeCancelarOrdem(ordem, "u1", "aluno")).toBe(true);
    expect(podeCancelarOrdem(ordem, "u2", "aluno")).toBe(false);
    expect(podeCancelarOrdem(ordem, "u2", "admin")).toBe(true);
  });

  it("não cancela oferta executada nem venda conjunta", () => {
    expect(podeCancelarOrdem({ ...ordem, status: "EXECUTADA" }, "u1", "aluno")).toBe(false);
    expect(podeCancelarOrdem({ ...ordem, modalidade: "CONJUNTA" }, "u1", "aluno")).toBe(false);
  });

  it("só o comprador compra oferta avulsa aberta", () => {
    expect(podeComprarOrdem(ordem, "comprador")).toBe(true);
    expect(podeComprarOrdem(ordem, "aluno")).toBe(false);
    expect(podeComprarOrdem(ordem, "admin")).toBe(false);
    expect(podeComprarOrdem({ ...ordem, status: "CANCELADA" }, "comprador")).toBe(false);
  });
});
