import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { PlantioFormModal } from "@/components/plantios/PlantioFormModal";
import { calcularPerda, calcularPrevisao } from "@/data/plantios/plantio";
import { fazenda, cultura, plantio } from "./fazendas-fixtures";
const base = {
  aberto: true,
  talhao: fazenda.talhoes[0],
  fazenda,
  culturas: [
    cultura,
    { ...cultura, id: "inverno", nome: "Trigo", estacoes: ["inverno"] },
  ],
  anteriores: [],
  onSalvar: vi.fn(),
  onFechar: vi.fn(),
};
describe("PlantioFormModal", () => {
  it("desabilita cultura fora da estação e mostra motivo", () => {
    render(<PlantioFormModal {...base} />);
    expect(
      screen.getByRole("option", { name: "Trigo — fora da estação atual" }),
    ).toBeDisabled();
  });
  it("mostra consumo, rotação e recomendação ao lado da escolha e envia", async () => {
    const salvar = vi.fn(),
      recomendar = vi.fn();
    render(
      <PlantioFormModal
        {...base}
        anteriores={[{ ...plantio, talhao_id: "livre", temporada: 1 }]}
        onSalvar={salvar}
        onRecomendar={recomendar}
        recomendacao={{
          culturaId: "cultura",
          culturaNome: "Milho",
          quantidade: 3,
          areaUsada: 6,
          aguaUsada: 9,
          valorEstimado: 48,
          penalidadeRotacao: true,
        }}
      />,
    );
    await userEvent.selectOptions(screen.getByLabelText("Cultura"), "cultura");
    await userEvent.clear(screen.getByLabelText("Quantidade"));
    await userEvent.type(screen.getByLabelText("Quantidade"), "2");
    expect(
      screen.getByRole("progressbar", { name: "Área usada" }),
    ).toHaveAttribute("aria-valuenow", "4");
    expect(
      screen.getByRole("progressbar", { name: "Água usada" }),
    ).toHaveAttribute("aria-valuenow", "6");
    expect(screen.getByText("Valor estimado: R$ 32.00")).toBeInTheDocument();
    expect(screen.getByText("Valor recomendado: R$ 48.00")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("-20%");
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir recomendação" }),
    );
    expect(recomendar).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Plantar" }));
    expect(salvar).toHaveBeenCalledWith({
      talhao_id: "livre",
      cultura_id: "cultura",
      quantidade: 2,
    });
  });
  it.each([
    ["1.5", "Quantidade deve ser um inteiro"],
    ["6", "Área insuficiente"],
  ])("bloqueia quantidade inválida %s", async (quantidade, mensagem) => {
    const salvar = vi.fn();
    render(<PlantioFormModal {...base} onSalvar={salvar} />);
    await userEvent.selectOptions(screen.getByLabelText("Cultura"), "cultura");
    await userEvent.clear(screen.getByLabelText("Quantidade"));
    await userEvent.type(screen.getByLabelText("Quantidade"), quantidade);
    await userEvent.click(screen.getByRole("button", { name: "Plantar" }));
    expect(screen.getByRole("alert")).toHaveTextContent(mensagem);
    expect(salvar).not.toHaveBeenCalled();
  });
  it("bloqueia água insuficiente e mostra erro 422 da API", async () => {
    render(
      <PlantioFormModal
        {...base}
        fazenda={{ ...fazenda, agua_disponivel: 1 }}
        erro={{
          status: 422,
          mensagem: "Essa cultura não pode ser plantada nessa estação.",
        }}
      />,
    );
    expect(
      screen.getByText("Essa cultura não pode ser plantada nessa estação."),
    ).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Cultura"), "cultura");
    await userEvent.click(screen.getByRole("button", { name: "Plantar" }));
    expect(
      screen.getByText("Água insuficiente na fazenda"),
    ).toBeInTheDocument();
  });
});
describe("perda da colheita", () => {
  it.each([
    [0, 1],
    [4, 1],
    [5, 0.5],
    [7, 0.3],
    [10, 0],
    [15, 0],
  ])("%s dias de 10", (dias, esperada) =>
    expect(calcularPerda(dias, 10)).toBeCloseTo(esperada),
  );
  it("combina perda proporcional com rotação", () =>
    expect(calcularPrevisao(10, 20, 5, 10, true)).toBe(80));
});
