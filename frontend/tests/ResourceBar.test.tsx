import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ResourceBar } from "@/components/fazendas/ResourceBar";
describe("ResourceBar", () => {
  it("informa uso, total e cor de água", () => {
    render(<ResourceBar rotulo="Água" usado={25} total={100} tipo="agua" />);
    const barra = screen.getByRole("progressbar", { name: "Água" });
    expect(barra).toHaveAttribute("aria-valuenow", "25");
    expect(barra.firstChild).toHaveStyle({ width: "25%" });
    expect(barra.firstChild).toHaveClass("bg-blue-500");
    expect(screen.getByText("25 / 100")).toBeInTheDocument();
  });
  it("limita visualmente excesso e informa indisponibilidade", () => {
    render(<ResourceBar rotulo="Área" usado={12} total={10} tipo="area" />);
    expect(screen.getByRole("progressbar").firstChild).toHaveStyle({
      width: "100%",
    });
    expect(screen.getByText("Consumo acima do disponível")).toBeInTheDocument();
  });
  it("trata total zero sem divisão inválida", () => {
    render(<ResourceBar rotulo="Área" usado={0} total={0} tipo="area" />);
    expect(screen.getByRole("progressbar").firstChild).toHaveStyle({
      width: "0%",
    });
  });
});
