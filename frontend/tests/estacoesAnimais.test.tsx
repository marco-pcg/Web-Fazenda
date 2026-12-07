import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TemporadaStepper } from "@/components/temporadas/TemporadaStepper";
import { FormModal } from "@/components/shared/FormModal";
import { camposEstacao, validarEstacao } from "@/data/estacoes/estacao";
import { validarTemporada } from "@/data/temporadas/temporada";
import { validarRebanho } from "@/data/rebanhos/rebanho";

describe("TemporadaStepper", () => {
  it.each([
    ["PLANEJADA", "Planejada", true],
    ["PROCESSANDO", "Processando", false],
    ["ATIVA", "Ativa", true],
    ["ENCERRADA", "Encerrada", false],
  ] as const)("%s marca a etapa atual e o botão de avançar", (status, rotulo, temBotao) => {
    render(<TemporadaStepper status={status} onAvancar={vi.fn()} />);
    expect(screen.getByText(rotulo).closest("li")).toHaveAttribute("aria-current", "step");
    expect(!!screen.queryByRole("button", { name: "Avançar" })).toBe(temBotao);
  });

  it("chama onAvancar e esconde o botão sem permissão", async () => {
    const onAvancar = vi.fn();
    const { rerender } = render(<TemporadaStepper status="ATIVA" onAvancar={onAvancar} />);
    await userEvent.click(screen.getByRole("button", { name: "Avançar" }));
    expect(onAvancar).toHaveBeenCalledOnce();
    rerender(<TemporadaStepper status="ATIVA" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("validações iguais aos DTOs", () => {
  it("estação exige ordem inteira e fatores positivos", () => {
    expect(validarEstacao({ ordem: "1.5", fator_produtividade: "0", fator_agua: "-1" })).toEqual({
      ordem: "A ordem deve ser um número inteiro",
      fator_produtividade: "O fator de produtividade deve ser maior que zero",
      fator_agua: "O fator de água deve ser maior que zero",
    });
    expect(validarEstacao({ ordem: "2", fator_produtividade: "1.1", fator_agua: "" })).toEqual({});
  });

  it("temporada não aceita fim antes do início", () => {
    expect(validarTemporada({ data_inicio: "2026-10-20", data_fim: "2026-10-01" })).toHaveProperty(
      "data_fim",
    );
    expect(validarTemporada({ data_inicio: "2026-10-20", data_fim: "2026-12-20" })).toEqual({});
  });

  it("rebanho exige quantidade inteira", () => {
    expect(validarRebanho({ quantidade: "2.5" })).toHaveProperty("quantidade");
    expect(validarRebanho({ quantidade: "3" })).toEqual({});
  });

  it("FormModal junta a validação extra e não envia", async () => {
    const onSalvar = vi.fn();
    render(
      <FormModal
        aberto
        titulo="Nova estação"
        campos={camposEstacao}
        valoresIniciais={{ nome: "VERAO", ordem: "0", fator_agua: "0" }}
        validar={validarEstacao}
        onSalvar={onSalvar}
        onFechar={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(screen.getByText("Ordem no ciclo deve ser no mínimo 1")).toBeInTheDocument();
    expect(screen.getByText("O fator de água deve ser maior que zero")).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });
});
