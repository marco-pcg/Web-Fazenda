import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MoneyText } from "@/components/shared/MoneyText";

describe("MoneyText", () => {
  it("formata o valor em reais no padrão pt-BR", () => {
    render(<MoneyText valor={1234.5} />);

    expect(screen.getByText(/R\$\s*1\.234,50/)).toBeInTheDocument();
  });

  it("não mostra variação quando não recebe valor anterior", () => {
    const { container } = render(<MoneyText valor={10} />);

    expect(container.firstChild).toHaveAttribute("data-variacao", "estavel");
    expect(screen.queryByText(/subiu|caiu/)).not.toBeInTheDocument();
  });

  it("mostra alta quando o valor sobe em relação ao anterior", () => {
    const { container } = render(<MoneyText valor={12} anterior={10} />);

    expect(container.firstChild).toHaveAttribute("data-variacao", "alta");
    expect(container.firstChild).toHaveClass("text-green-600");
    expect(screen.getByText(/subiu em relação a R\$\s*10,00/)).toBeInTheDocument();
  });

  it("mostra queda quando o valor cai em relação ao anterior", () => {
    const { container } = render(<MoneyText valor={8.5} anterior={10} />);

    expect(container.firstChild).toHaveAttribute("data-variacao", "queda");
    expect(container.firstChild).toHaveClass("text-destructive");
    expect(screen.getByText(/caiu em relação a R\$\s*10,00/)).toBeInTheDocument();
  });

  it("não mostra variação quando o valor é igual ao anterior", () => {
    const { container } = render(<MoneyText valor={10} anterior={10} />);

    expect(container.firstChild).toHaveAttribute("data-variacao", "estavel");
    expect(screen.queryByText(/subiu|caiu/)).not.toBeInTheDocument();
  });
});
