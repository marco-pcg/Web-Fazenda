import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { FazendaDashboard } from "@/components/fazendas/FazendaDashboard";
import { fazenda, cultura, plantio } from "./fazendas-fixtures";
describe("FazendaDashboard", () => {
  it("mostra recursos, previsão com rotação e crescimento", () => {
    render(
      <FazendaDashboard
        fazenda={fazenda}
        culturas={[cultura]}
        plantios={[{ ...plantio, penalidade_rotacao: true }]}
        dataAtual="2026-12-06"
      />,
    );
    expect(screen.getByText("Água disponível: 60 / 100")).toBeInTheDocument();
    expect(screen.getByText("Área livre: 10 / 30")).toBeInTheDocument();
    expect(screen.getByText("R$ 64.00")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Crescimento A2" }),
    ).toHaveAttribute("aria-valuenow", "50");
  });
  it("abre plantio livre e oferece colher talhão maduro", async () => {
    const onPlantar = vi.fn(),
      onColher = vi.fn();
    render(
      <FazendaDashboard
        fazenda={fazenda}
        culturas={[cultura]}
        plantios={[plantio]}
        dataAtual="2026-12-11"
        onPlantar={onPlantar}
        onColher={onColher}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Plantar em A1" }),
    );
    expect(onPlantar).toHaveBeenCalledWith(fazenda.talhoes[0]);
    await userEvent.click(screen.getByRole("button", { name: "Colher A2" }));
    expect(onColher).toHaveBeenCalledWith(plantio);
    expect(screen.getByText("Pronto")).toBeInTheDocument();
  });
  it("esconde ações quando callbacks de permissão não são fornecidos", () => {
    render(
      <FazendaDashboard
        fazenda={fazenda}
        culturas={[cultura]}
        plantios={[plantio]}
        dataAtual="2026-12-06"
      />,
    );
    expect(
      screen.queryByRole("button", { name: /Plantar|Colher/ }),
    ).not.toBeInTheDocument();
  });
});
