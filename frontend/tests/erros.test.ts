import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { traduzirErro } from "@/lib/api/erros";

function erroAxios(status: number, data: unknown = {}) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError("falhou", "ERR", config, null, {
    status,
    statusText: "",
    headers: {},
    config,
    data,
  });
}

describe("traduzirErro", () => {
  it("trata erro sem resposta como falha de conexão", () => {
    expect(traduzirErro(new Error("rede"))).toEqual({
      status: 0,
      mensagem: "Não foi possível falar com a API",
    });
  });

  it("usa a primeira mensagem da API e lista os campos em erros 400", () => {
    const erro = erroAxios(400, { message: ["nome é obrigatório", "idade inválida"] });
    expect(traduzirErro(erro)).toEqual({
      status: 400,
      mensagem: "nome é obrigatório",
      campos: ["nome é obrigatório", "idade inválida"],
    });
  });

  it("não lista campos quando há só uma mensagem", () => {
    const erro = erroAxios(422, { message: "nome duplicado" });
    expect(traduzirErro(erro)).toEqual({ status: 422, mensagem: "nome duplicado", campos: undefined });
  });

  it.each([
    [401, "Sessão expirada, faça login novamente"],
    [403, "Você não tem permissão para isso"],
    [404, "Registro não encontrado"],
    [409, "Registro em conflito"],
    [429, "Muitas requisições, aguarde um pouco"],
    [500, "Não foi possível falar com a API"],
    [418, "Erro inesperado"],
  ])("traduz status %i", (status, mensagem) => {
    expect(traduzirErro(erroAxios(status)).mensagem).toBe(mensagem);
  });

  it("prefere a mensagem da API em conflitos", () => {
    const erro = erroAxios(409, { message: "Espécie já existe" });
    expect(traduzirErro(erro).mensagem).toBe("Espécie já existe");
  });
});
