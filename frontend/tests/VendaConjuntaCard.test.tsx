import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { VendaConjuntaCard } from "@/components/mercado/VendaConjuntaCard";
import type { VendaConjuntaDetalhe } from "@/data/cooperativa/vendaConjunta";
import type { Ordem } from "@/data/ordens/ordem";

function contribuicao(id: string, fazendaId: string, usuarioId: string, quantidade: number): Ordem {
  return {
    id,
    tipo: "VENDA",
    modalidade: "CONJUNTA",
    status: "ABERTA",
    produtoId: "p1",
    usuarioId,
    fazendaId,
    vendaConjuntaId: "v1",
    ordemOrigemId: null,
    temporada: 1,
    quantidade,
    precoUnitario: null,
    valorTotal: null,
    criadoEm: null,
  };
}

const vendaBase: VendaConjuntaDetalhe = {
  id: "v1",
  produtoId: "p1",
  turmaId: "t1",
  criadorId: "ana",
  temporada: 1,
  status: "ABERTA",
  valorBruto: null,
  taxa: null,
  valorLiquido: null,
  criadoEm: null,
  contribuicoes: [
    contribuicao("c1", "f1", "ana", 30),
    contribuicao("c2", "f2", "bruno", 70),
  ],
  quantidade: 100,
  compravel: true,
};

const nomesFazendas = { f1: "Fazenda Esperança", f2: "Fazendinha Feliz" };

const props = {
  venda: vendaBase,
  nomeProduto: "Milho",
  unidade: "kg",
  nomesFazendas,
  usuarioId: "ana",
  perfil: "aluno",
  podeParticipar: true,
  podeDistribuir: true,
  podeComprar: false,
  onContribuir: vi.fn(),
  onAlterar: vi.fn(),
  onRetirar: vi.fn(),
  onDistribuir: vi.fn(),
  onComprar: vi.fn(),
};

describe("VendaConjuntaCard", () => {
  it("mostra produto, status, total e a contribuição de cada fazenda", () => {
    render(<VendaConjuntaCard {...props} />);

    expect(screen.getByText("Milho")).toBeInTheDocument();
    expect(screen.getByText("Aberta")).toBeInTheDocument();
    expect(screen.getByText(/total 100 kg/)).toBeInTheDocument();
    expect(screen.getByText(/Fazenda Esperança \(você\)/)).toBeInTheDocument();
    expect(screen.getByText("Fazendinha Feliz")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: /Fazenda Esperança/ })).toHaveAttribute(
      "aria-valuenow",
      "30",
    );
    expect(screen.getByRole("progressbar", { name: /Fazendinha Feliz/ })).toHaveAttribute(
      "aria-valuenow",
      "70",
    );
  });

  it("estima taxa de 5% e líquido de cada fazenda a partir do preço unitário", () => {
    render(<VendaConjuntaCard {...props} precoUnitario={2} />);

    expect(screen.getByText(/Valor bruto \(estimado\)/)).toBeInTheDocument();
    expect(screen.getByTestId("valor-bruto")).toHaveTextContent(/R\$\s*200,00/);
    expect(screen.getByText(/Taxa da cooperativa \(5%\)/)).toBeInTheDocument();
    expect(screen.getByTestId("taxa")).toHaveTextContent(/R\$\s*10,00/);
    expect(screen.getByTestId("valor-liquido")).toHaveTextContent(/R\$\s*190,00/);
    expect(screen.getByTestId("liquido-c1")).toHaveTextContent(/R\$\s*57,00/);
    expect(screen.getByTestId("liquido-c2")).toHaveTextContent(/R\$\s*133,00/);
  });

  it("divide os centavos sem perder nem criar valor", () => {
    const tres: VendaConjuntaDetalhe = {
      ...vendaBase,
      status: "AGUARDANDO_DISTRIBUICAO",
      valorBruto: 100.01,
      contribuicoes: [
        contribuicao("a", "f1", "ana", 1),
        contribuicao("b", "f2", "bruno", 1),
        contribuicao("c", "f3", "carla", 1),
      ],
    };
    render(<VendaConjuntaCard {...props} venda={tres} />);

    expect(screen.getByText(/Valor bruto$/)).toBeInTheDocument();
    expect(screen.getByTestId("taxa")).toHaveTextContent(/R\$\s*5,00/);
    expect(screen.getByTestId("valor-liquido")).toHaveTextContent(/R\$\s*95,01/);
    for (const id of ["a", "b", "c"]) {
      expect(screen.getByTestId(`liquido-${id}`)).toHaveTextContent(/R\$\s*31,67/);
    }
  });

  it("usa a taxa e o líquido que a API devolveu depois da distribuição", () => {
    const distribuida: VendaConjuntaDetalhe = {
      ...vendaBase,
      status: "DISTRIBUIDA",
      valorBruto: 200,
      taxa: 10,
      valorLiquido: 190,
    };
    render(<VendaConjuntaCard {...props} venda={distribuida} />);

    expect(screen.getByText("Distribuída")).toBeInTheDocument();
    expect(screen.getByTestId("valor-liquido")).toHaveTextContent(/R\$\s*190,00/);
    expect(screen.queryByRole("button", { name: "Distribuir" })).not.toBeInTheDocument();
  });

  it("oferece contribuir só a quem ainda não contribuiu", async () => {
    const user = userEvent.setup();
    const onContribuir = vi.fn();
    const { rerender } = render(
      <VendaConjuntaCard {...props} usuarioId="carla" onContribuir={onContribuir} />,
    );

    await user.click(screen.getByRole("button", { name: "Contribuir" }));
    expect(onContribuir).toHaveBeenCalledTimes(1);

    rerender(<VendaConjuntaCard {...props} usuarioId="ana" onContribuir={onContribuir} />);
    expect(screen.queryByRole("button", { name: "Contribuir" })).not.toBeInTheDocument();
  });

  it("deixa alterar e retirar apenas a própria contribuição", async () => {
    const user = userEvent.setup();
    const onRetirar = vi.fn();
    const onAlterar = vi.fn();
    render(<VendaConjuntaCard {...props} onRetirar={onRetirar} onAlterar={onAlterar} />);

    expect(
      screen.queryByRole("button", { name: /Retirar contribuição de Fazendinha Feliz/ }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Retirar contribuição de Fazenda Esperança/ }));
    await user.click(screen.getByRole("button", { name: /Alterar contribuição de Fazenda Esperança/ }));

    expect(onRetirar).toHaveBeenCalledWith(vendaBase.contribuicoes[0]);
    expect(onAlterar).toHaveBeenCalledWith(vendaBase.contribuicoes[0]);
  });

  it("só o criador ou o admin distribui, e só depois da compra", async () => {
    const user = userEvent.setup();
    const onDistribuir = vi.fn();
    const aguardando: VendaConjuntaDetalhe = { ...vendaBase, status: "AGUARDANDO_DISTRIBUICAO" };
    const { rerender } = render(
      <VendaConjuntaCard {...props} venda={aguardando} onDistribuir={onDistribuir} />,
    );

    await user.click(screen.getByRole("button", { name: "Distribuir" }));
    expect(onDistribuir).toHaveBeenCalledTimes(1);

    rerender(<VendaConjuntaCard {...props} venda={aguardando} usuarioId="bruno" />);
    expect(screen.queryByRole("button", { name: "Distribuir" })).not.toBeInTheDocument();

    rerender(<VendaConjuntaCard {...props} venda={aguardando} usuarioId="x" perfil="admin" />);
    expect(screen.getByRole("button", { name: "Distribuir" })).toBeInTheDocument();

    rerender(<VendaConjuntaCard {...props} venda={vendaBase} />);
    expect(screen.queryByRole("button", { name: "Distribuir" })).not.toBeInTheDocument();
  });

  it("bloqueia a compra com menos de 2 fazendas e libera com 2 ou mais", async () => {
    const user = userEvent.setup();
    const onComprar = vi.fn();
    const comprador = { ...props, perfil: "comprador", usuarioId: "comp", podeComprar: true, onComprar };
    const { rerender } = render(
      <VendaConjuntaCard {...comprador} venda={{ ...vendaBase, compravel: false }} />,
    );

    expect(screen.getByRole("button", { name: "Comprar lote" })).toBeDisabled();
    expect(screen.getByText(/pelo menos 2 fazendas/)).toBeInTheDocument();

    rerender(<VendaConjuntaCard {...comprador} venda={vendaBase} />);
    await user.click(screen.getByRole("button", { name: "Comprar lote" }));
    expect(onComprar).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Contribuir" })).not.toBeInTheDocument();
  });
});
