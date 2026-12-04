import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { OperacoesPlantio } from "@/components/plantios/OperacoesPlantio";
import { useOperacoesPlantio } from "@/hooks/useOperacoesPlantio";
import { hoje } from "@/data/plantios/plantio";
import { fazenda, cultura, plantio } from "./fazendas-fixtures";
function diasAntes(dias: number) {
  const data = new Date(`${hoje()}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() - dias);
  return data.toISOString().slice(0, 10);
}
describe("confirmação da colheita", () => {
  it.each([
    [4, "100.00%"],
    [5, "50.00%"],
    [10, "0.00%"],
  ])("mostra perda ao colher com %s dias", (dias, perda) => {
    const { result } = renderHook(() => useOperacoesPlantio(() => {}));
    act(() =>
      result.current.oferecerColheita({
        ...plantio,
        data_plantio: diasAntes(dias),
        penalidade_rotacao: true,
      }),
    );
    render(
      <OperacoesPlantio
        operacoes={result.current}
        fazenda={fazenda}
        culturas={[cultura]}
        plantios={[plantio]}
        podeRecomendar={false}
      />,
    );
    expect(screen.getByRole("alertdialog")).toHaveTextContent(
      `Perda prevista por antecipação: ${perda}`,
    );
    expect(screen.getByRole("alertdialog")).toHaveTextContent(
      "Rotação: aproveitamento reduzido em mais 20%",
    );
  });
});
