import { describe, it, expect } from "vitest";
import { validarCadastro } from "@/data/fazendas/validacao";
import { camposTalhao } from "@/data/talhoes/talhao";
import { camposFazenda } from "@/data/fazendas/fazenda";
import { camposCultura } from "@/data/culturas/cultura";
const talhao = {
  fazenda_id: "00000000-0000-4000-8000-000000000001",
  codigo: "A1",
  area: "10",
};
describe("validação dos DTOs de fazendas", () => {
  it("aceita talhão válido", () =>
    expect(validarCadastro(camposTalhao, talhao)).toEqual([]));
  it.each([
    { ...talhao, codigo: "a1" },
    { ...talhao, area: "1.5" },
    { ...talhao, fazenda_id: "inválido" },
  ])("bloqueia talhão inválido", (v) =>
    expect(validarCadastro(camposTalhao, v).length).toBeGreaterThan(0),
  );
  it("rejeita água fracionária antes do envio", () =>
    expect(
      validarCadastro(camposFazenda, {
        nome: "Fazenda",
        agua_total: "1.5",
        estacao_atual: "primavera",
      }),
    ).toContain("Água total deve ser inteiro"));
  it("rejeita crescimento fracionário e valores não finitos", () => {
    const erros = validarCadastro(camposCultura, {
      nome: "Milho",
      estacoes: ["primavera"],
      area_por_unidade: "1",
      agua_por_unidade: "1",
      dias_crescimento: "1.5",
      rendimento_por_unidade: "2",
      valor_por_unidade: "Infinity",
    });
    expect(erros).toContain("Dias de crescimento deve ser inteiro");
    expect(erros).toContain("Valor por unidade deve ser um número finito");
  });
});
