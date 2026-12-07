import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MercadoDashboard } from "@/components/mercado/MercadoDashboard";
import type { CotacaoProduto } from "@/data/cotacoes/cotacao";
import type { ItemEstoque } from "@/data/estoque/estoque";

const cotacoes: CotacaoProduto[] = [
  {
    produtoId: "p1",
    nome: "Milho",
    unidade: "kg",
    precoBase: 10,
    sensibilidade: 0.01,
    quantidadeVendida: 100,
    precoAtual: 5,
  },
  {
    produtoId: "p2",
    nome: "Feijão",
    unidade: "kg",
    precoBase: 8,
    sensibilidade: 0.02,
    quantidadeVendida: 0,
    precoAtual: 8,
  },
];

const estoque: ItemEstoque[] = [
  {
    id: "f1:cultura:milho",
    fazendaId: "f1",
    produtoId: "p1",
    produto: "Milho",
    chave: "cultura:milho",
    quantidade: 480,
    racao: 0,
  },
];

function cardDe(nome: string) {
  return screen.getByRole("article", { name: nome });
}

describe("MercadoDashboard", () => {
  it("mostra um card por produto com preço, variação e estoque", () => {
    render(<MercadoDashboard cotacoes={cotacoes} estoque={estoque} onCriarOferta={vi.fn()} />);

    expect(cardDe("Milho")).toHaveTextContent(/R\$\s*5,00/);
    expect(cardDe("Milho")).toHaveTextContent("Em estoque: 480 kg");
    expect(cardDe("Feijão")).toHaveTextContent(/R\$\s*8,00/);
    expect(screen.getAllByText(/caiu em relação a R\$\s*10,00/).length).toBeGreaterThan(0);
  });

  it("limita a altura da lista de cards com rolagem", () => {
    render(<MercadoDashboard cotacoes={cotacoes} estoque={estoque} onCriarOferta={vi.fn()} />);

    const secao = screen.getByRole("region", { name: "Cotações atuais" });
    expect(secao.className).toContain("overflow-y-auto");
    expect(secao.className).toContain("max-h-");
  });

  it("mostra a curva do primeiro produto com o ponto atual e troca ao clicar no card", async () => {
    const user = userEvent.setup();
    render(<MercadoDashboard cotacoes={cotacoes} estoque={estoque} onCriarOferta={vi.fn()} />);

    expect(screen.getByRole("img", { name: "Curva de preço de Milho" })).toBeInTheDocument();
    expect(screen.getByTestId("ponto-atual")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ver curva de Feijão" }));

    expect(screen.getByRole("img", { name: "Curva de preço de Feijão" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver curva de Feijão" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("não mostra criação de oferta sem permissão para vender", () => {
    render(<MercadoDashboard cotacoes={cotacoes} estoque={estoque} onCriarOferta={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Criar oferta" })).not.toBeInTheDocument();
  });

  it("esconde estoque e criação de oferta quando não há estoque (comprador)", () => {
    render(<MercadoDashboard cotacoes={cotacoes} estoque={null} podeVender onCriarOferta={vi.fn()} />);

    expect(screen.queryByText(/Em estoque/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Criar oferta" })).not.toBeInTheDocument();
  });

  it("coloca a criação de oferta direto em cada card", () => {
    render(
      <MercadoDashboard cotacoes={cotacoes} estoque={estoque} podeVender onCriarOferta={vi.fn()} />,
    );

    expect(within(cardDe("Milho")).getByRole("button", { name: "Criar oferta" })).toBeInTheDocument();
    expect(within(cardDe("Feijão")).getByRole("button", { name: "Criar oferta" })).toBeInTheDocument();
  });

  it("simula no card e mostra o ponto simulado na curva à esquerda", async () => {
    const user = userEvent.setup();
    render(
      <MercadoDashboard cotacoes={cotacoes} estoque={estoque} podeVender onCriarOferta={vi.fn()} />,
    );

    await user.type(within(cardDe("Milho")).getByLabelText(/Quantidade/), "100");

    expect(screen.getByTestId("valor-recebido")).toHaveTextContent(/R\$\s*500,00/);
    expect(screen.getByTestId("preco-depois")).toHaveTextContent(/R\$\s*3,33/);
    expect(screen.getByTestId("ponto-simulado")).toBeInTheDocument();
  });

  it("digitar em outro card troca a curva para o produto dele", async () => {
    const user = userEvent.setup();
    render(
      <MercadoDashboard cotacoes={cotacoes} estoque={estoque} podeVender onCriarOferta={vi.fn()} />,
    );

    await user.type(within(cardDe("Feijão")).getByLabelText(/Quantidade/), "1");

    expect(screen.getByRole("img", { name: "Curva de preço de Feijão" })).toBeInTheDocument();
  });

  it("recusa quantidade acima do saldo e não envia a oferta", async () => {
    const user = userEvent.setup();
    const onCriarOferta = vi.fn();
    render(
      <MercadoDashboard
        cotacoes={cotacoes}
        estoque={estoque}
        podeVender
        onCriarOferta={onCriarOferta}
      />,
    );
    const milho = cardDe("Milho");

    await user.type(within(milho).getByLabelText(/Quantidade/), "481");
    await user.click(within(milho).getByRole("button", { name: "Criar oferta" }));

    expect(within(milho).getByText(/acima do saldo em estoque \(480\)/)).toBeInTheDocument();
    expect(onCriarOferta).not.toHaveBeenCalled();
  });

  it("envia a oferta do card e limpa o campo quando dá certo", async () => {
    const user = userEvent.setup();
    const onCriarOferta = vi.fn().mockResolvedValue(true);
    render(
      <MercadoDashboard
        cotacoes={cotacoes}
        estoque={estoque}
        podeVender
        onCriarOferta={onCriarOferta}
      />,
    );
    const milho = cardDe("Milho");
    const campo = within(milho).getByLabelText(/Quantidade/);

    await user.type(campo, "10");
    await user.click(within(milho).getByRole("button", { name: "Criar oferta" }));

    expect(onCriarOferta).toHaveBeenCalledWith("p1", 10);
    await vi.waitFor(() => expect(campo).toHaveValue(null));
  });

  it("mantém a quantidade e mostra o erro da API quando a criação falha", async () => {
    const user = userEvent.setup();
    const onCriarOferta = vi.fn().mockResolvedValue(false);
    render(
      <MercadoDashboard
        cotacoes={cotacoes}
        estoque={estoque}
        podeVender
        erroOferta="Quantidade insuficiente em estoque."
        onCriarOferta={onCriarOferta}
      />,
    );
    const milho = cardDe("Milho");
    const campo = within(milho).getByLabelText(/Quantidade/);

    await user.type(campo, "10");
    await user.click(within(milho).getByRole("button", { name: "Criar oferta" }));

    expect(await within(milho).findByText("Quantidade insuficiente em estoque.")).toBeInTheDocument();
    expect(campo).toHaveValue(10);
  });

  it("avisa quando não há produto ativo no mercado", () => {
    render(<MercadoDashboard cotacoes={[]} estoque={estoque} onCriarOferta={vi.fn()} />);

    expect(screen.getByText("Nenhum produto ativo no mercado")).toBeInTheDocument();
  });
});
