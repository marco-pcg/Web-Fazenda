import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TurmaDetailCard } from "@/components/turmas/TurmaDetailCard";
import type { TurmaDetalhe } from "@/data/turmas/turma";

const turmaBase: TurmaDetalhe = {
  id: "11111111-1111-4111-8111-111111111111",
  codigo: "3A01",
  nome: "3º Ano A - Agropecuária",
  ano: 2026,
  maxAlunos: 40,
  professorId: "22222222-2222-4222-8222-222222222222",
  professorNome: "Professor Silva",
  professorEmail: "silva@webfazenda.com",
  totalAlunos: 2,
  alunos: [
    {
      id: "33333333-3333-4333-8333-333333333333",
      nome: "Ana Souza",
      email: "ana@webfazenda.com",
      matriculadoEm: "2026-02-01",
    },
    {
      id: "44444444-4444-4444-8444-444444444444",
      nome: "Bruno Lima",
      email: "bruno@webfazenda.com",
      matriculadoEm: "2026-02-02",
    },
  ],
};

describe("TurmaDetailCard", () => {
  it("exibe dados da turma, professor, vagas e lista de alunos", () => {
    render(<TurmaDetailCard turma={turmaBase} onMatricular={vi.fn()} />);

    expect(screen.getByText("3º Ano A - Agropecuária")).toBeInTheDocument();
    expect(screen.getByText("Professor Silva")).toBeInTheDocument();
    expect(screen.getByTestId("vagas-turma")).toHaveTextContent("2 de 40 vagas");
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("Bruno Lima")).toBeInTheDocument();
  });

  it("valida o UUID antes de matricular e chama onMatricular quando válido", async () => {
    const user = userEvent.setup();
    const onMatricular = vi.fn();
    render(<TurmaDetailCard turma={turmaBase} onMatricular={onMatricular} />);

    const campo = screen.getByLabelText("Aluno");
    const botao = screen.getByRole("button", { name: "Matricular" });

    await user.type(campo, "id-invalido");
    await user.click(botao);
    expect(screen.getByText("Informe um UUID de aluno válido")).toBeInTheDocument();
    expect(onMatricular).not.toHaveBeenCalled();

    const uuidValido = "55555555-5555-4555-8555-555555555555";
    await user.clear(campo);
    await user.type(campo, uuidValido);
    await user.click(botao);

    expect(onMatricular).toHaveBeenCalledWith(uuidValido);
  });

  it("exibe erro da API e bloqueia matrícula quando a turma está lotada", () => {
    const turmaLotada: TurmaDetalhe = {
      ...turmaBase,
      maxAlunos: 2,
    };

    render(
      <TurmaDetailCard
        turma={turmaLotada}
        erroMatricula="Aluno já matriculado nesta turma."
        onMatricular={vi.fn()}
      />,
    );

    expect(screen.getByTestId("vagas-turma")).toHaveTextContent("2 de 2 vagas");
    expect(screen.getByText("Turma lotada")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Matricular" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Aluno já matriculado nesta turma.",
    );
  });
});
