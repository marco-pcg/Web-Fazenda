import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RebanhoCard } from "@/components/rebanhos/RebanhoCard";
import {
  calcularPreviaAlimentacao,
  mensagemErroAlimentar,
  type Rebanho,
} from "@/data/rebanhos/rebanho";

const rebanho: Rebanho = {
  id: "rebanho-1",
  fazendaId: "fazenda-1",
  especieId: "especie-1",
  quantidade: 10,
  saude: "SAUDAVEL",
  ultimaAlimentacao: null,
};

const especie = { nome: "Vaca", consumoRacao: 2, produto: "leite" };

describe("calcularPreviaAlimentacao", () => {
  it("fornece tudo quando o estoque basta", () => {
    expect(calcularPreviaAlimentacao(10, 2, 50)).toEqual({
      necessaria: 20,
      fornecida: 20,
      proporcao: 1,
    });
  });

  it("fornece só o estoque quando falta ração", () => {
    expect(calcularPreviaAlimentacao(10, 2, 5)).toEqual({
      necessaria: 20,
      fornecida: 5,
      proporcao: 0.25,
    });
  });

  it("considera atendido quando não precisa de ração", () => {
    expect(calcularPreviaAlimentacao(10, 0, 0).proporcao).toBe(1);
  });

  it("arredonda como a API", () => {
    expect(calcularPreviaAlimentacao(3, 0.1, 0.1)).toEqual({
      necessaria: 0.3,
      fornecida: 0.1,
      proporcao: 0.3333,
    });
  });
});

describe("RebanhoCard", () => {
  it("mostra espécie, quantidade, saúde e prévia completa", () => {
    render(<RebanhoCard rebanho={rebanho} especie={especie} fazenda="Fazenda Sol" estoqueRacao={50} />);
    expect(screen.getByText("Vaca")).toBeInTheDocument();
    expect(screen.getByText("Fazenda Sol")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Saudável")).toBeInTheDocument();
    expect(screen.getByText("Ração necessária: 20")).toBeInTheDocument();
    expect(screen.getByText("Ração fornecida: 20 (estoque: 50)")).toBeInTheDocument();
    expect(screen.getByText("Proporção atendida: 100%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Proporção atendida" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(screen.queryByText(/ficará subnutrido/)).not.toBeInTheDocument();
  });

  it("avisa que o rebanho ficará subnutrido quando falta ração", () => {
    render(
      <RebanhoCard rebanho={{ ...rebanho, saude: "SUBNUTRIDO" }} especie={especie} estoqueRacao={5} />,
    );
    expect(screen.getByText("Subnutrido")).toBeInTheDocument();
    expect(screen.getByText("Ração fornecida: 5 (estoque: 5)")).toBeInTheDocument();
    expect(screen.getByText("Proporção atendida: 25%")).toBeInTheDocument();
    expect(screen.getByText("Falta ração: o rebanho ficará subnutrido.")).toBeInTheDocument();
  });

  it("mostra só a ração necessária quando o estoque não está disponível", () => {
    render(<RebanhoCard rebanho={rebanho} especie={especie} estoqueRacao={null} />);
    expect(screen.getByText("Ração necessária: 20")).toBeInTheDocument();
    expect(screen.getByText("Estoque de ração indisponível.")).toBeInTheDocument();
  });

  it("chama onAlimentar e mostra o erro de já alimentado", async () => {
    const onAlimentar = vi.fn();
    const erro = mensagemErroAlimentar({
      status: 409,
      mensagem: "Este rebanho já foi alimentado nesta temporada.",
    });
    render(
      <RebanhoCard
        rebanho={rebanho}
        especie={especie}
        estoqueRacao={50}
        erro={erro}
        onAlimentar={onAlimentar}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Alimentar" }));
    expect(onAlimentar).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent("já foi alimentado nesta temporada");
  });

  it("esconde o botão sem permissão e desabilita enquanto alimenta", () => {
    const { rerender } = render(<RebanhoCard rebanho={rebanho} especie={especie} estoqueRacao={50} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(
      <RebanhoCard rebanho={rebanho} especie={especie} estoqueRacao={50} alimentando onAlimentar={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Alimentando..." })).toBeDisabled();
  });
});
