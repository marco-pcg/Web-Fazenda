import { describe, expect, it } from "vitest";
import { montarValores, validarFormulario, type Campo } from "@/data/formulario";

const campos: Campo[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true, min: 3 },
  { nome: "email", rotulo: "E-mail", tipo: "email" },
  { nome: "idade", rotulo: "Idade", tipo: "numero", min: 0, max: 120 },
  { nome: "id", rotulo: "ID", tipo: "uuid" },
  { nome: "ativo", rotulo: "Ativo", tipo: "checkbox" },
  { nome: "tags", rotulo: "Tags", tipo: "multiselect", min: 1, obrigatorio: true },
];

describe("montarValores", () => {
  it("usa o valor vazio de cada tipo e respeita os valores iniciais", () => {
    expect(montarValores(campos, { nome: "Boi" })).toEqual({
      nome: "Boi",
      email: "",
      idade: "",
      id: "",
      ativo: false,
      tags: [],
    });
  });
});

describe("validarFormulario", () => {
  it("aponta campos obrigatórios vazios", () => {
    const erros = validarFormulario(campos, montarValores(campos));
    expect(erros).toEqual({
      nome: "Nome é obrigatório",
      tags: "Tags é obrigatório",
    });
  });

  it("valida formato, números e tamanho", () => {
    const erros = validarFormulario(campos, {
      nome: "Bo",
      email: "invalido",
      idade: "200",
      id: "123",
      ativo: true,
      tags: ["a"],
    });
    expect(erros).toEqual({
      nome: "Nome deve ter no mínimo 3 caracteres",
      email: "Informe um e-mail válido",
      idade: "Idade deve ser no máximo 120",
      id: "Informe um UUID válido",
    });
  });

  it("não retorna erros quando tudo é válido", () => {
    const erros = validarFormulario(campos, {
      nome: "Boi",
      email: "a@b.com",
      idade: "5",
      id: "123e4567-e89b-12d3-a456-426614174000",
      ativo: false,
      tags: ["a"],
    });
    expect(erros).toEqual({});
  });
});
