import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PermissoesMatrix } from "@/components/perfis/PermissoesMatrix";
import type { Permissao } from "@/data/permissoes/permissao";

const permissoesMock: Permissao[] = [
  {
    id: "p1",
    nome: "usuarios:listar",
    descricao: "Listar usuários",
    modulo: "usuarios",
    acao: "listar",
  },
  {
    id: "p2",
    nome: "usuarios:criar",
    descricao: "Criar usuários",
    modulo: "usuarios",
    acao: "criar",
  },
  {
    id: "p3",
    nome: "turmas:listar",
    descricao: "Listar turmas",
    modulo: "turmas",
    acao: "listar",
  },
  {
    id: "p4",
    nome: "turmas:editar",
    descricao: "Editar turmas",
    modulo: "turmas",
    acao: "editar",
  },
];

describe("PermissoesMatrix", () => {
  it("agrupa permissões por módulo e ação e exibe o contador inicial", () => {
    render(
      <PermissoesMatrix
        permissoes={permissoesMock}
        selecionadas={["p1"]}
        onSalvar={vi.fn()}
      />,
    );

    expect(screen.getByText("usuarios")).toBeInTheDocument();
    expect(screen.getByText("turmas")).toBeInTheDocument();
    expect(screen.getByTestId("contador-permissoes")).toHaveTextContent(
      "1 de 4 selecionadas",
    );
  });

  it("permite alternar permissão individual e salvar os IDs selecionados", async () => {
    const user = userEvent.setup();
    const onSalvar = vi.fn();

    render(
      <PermissoesMatrix
        permissoes={permissoesMock}
        selecionadas={["p1"]}
        onSalvar={onSalvar}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "turmas:listar" }));
    expect(screen.getByTestId("contador-permissoes")).toHaveTextContent(
      "2 de 4 selecionadas",
    );

    await user.click(screen.getByRole("button", { name: "Salvar permissões" }));
    expect(onSalvar).toHaveBeenCalledWith(["p1", "p3"]);
  });

  it("marca e desmarca o módulo inteiro", async () => {
    const user = userEvent.setup();
    const onSalvar = vi.fn();

    render(
      <PermissoesMatrix
        permissoes={permissoesMock}
        selecionadas={[]}
        onSalvar={onSalvar}
      />,
    );

    const marcarUsuarios = screen.getByRole("checkbox", {
      name: "Marcar módulo inteiro usuarios",
    });

    await user.click(marcarUsuarios);
    expect(screen.getByTestId("contador-permissoes")).toHaveTextContent(
      "2 de 4 selecionadas",
    );

    await user.click(marcarUsuarios);
    expect(screen.getByTestId("contador-permissoes")).toHaveTextContent(
      "0 de 4 selecionadas",
    );
  });

  it("mostra estado vazio quando não há permissões", () => {
    render(
      <PermissoesMatrix
        permissoes={[]}
        selecionadas={[]}
        onSalvar={vi.fn()}
      />,
    );

    expect(screen.getByText("Nenhuma permissão cadastrada")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Salvar permissões" }),
    ).toBeDisabled();
  });
});
