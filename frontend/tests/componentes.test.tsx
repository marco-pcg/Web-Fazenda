import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/components/auth/LoginForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";

describe("LoginForm", () => {
  it("mostra erros de validação e não envia com campos vazios", async () => {
    const onEntrar = vi.fn();
    render(<LoginForm onEntrar={onEntrar} />);

    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByText("E-mail é obrigatório")).toBeInTheDocument();
    expect(screen.getByText("Senha é obrigatório")).toBeInTheDocument();
    expect(onEntrar).not.toHaveBeenCalled();
  });

  it("envia e-mail sem espaços e senha quando o formulário é válido", async () => {
    const onEntrar = vi.fn();
    render(<LoginForm onEntrar={onEntrar} />);

    await userEvent.type(screen.getByLabelText(/e-mail/i), " ana@fazenda.com ");
    await userEvent.type(screen.getByLabelText(/senha/i), "segredo123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(onEntrar).toHaveBeenCalledWith("ana@fazenda.com", "segredo123");
  });

  it("exibe o erro recebido e desabilita o botão enquanto envia", () => {
    render(<LoginForm onEntrar={vi.fn()} erro="E-mail ou senha incorretos" enviando />);

    expect(screen.getByRole("alert")).toHaveTextContent("E-mail ou senha incorretos");
    expect(screen.getByRole("button", { name: "Entrando..." })).toBeDisabled();
  });
});

describe("Pagination", () => {
  const props = {
    total: 25,
    limite: 10,
    onMudarLimite: vi.fn(),
  };

  it("desabilita 'Anterior' na primeira página e avança para a próxima", async () => {
    const onMudarPagina = vi.fn();
    render(<Pagination {...props} pagina={1} totalPaginas={3} onMudarPagina={onMudarPagina} />);

    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    expect(screen.getByText("25 registros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /anterior/i })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: /próxima/i }));
    expect(onMudarPagina).toHaveBeenCalledWith(2);
  });

  it("desabilita 'Próxima' na última página", () => {
    render(<Pagination {...props} pagina={3} totalPaginas={3} onMudarPagina={vi.fn()} />);
    expect(screen.getByRole("button", { name: /próxima/i })).toBeDisabled();
  });
});

describe("StatusBadge", () => {
  const mapa = {
    true: { texto: "Ativo", variante: "default" as const },
    false: { texto: "Inativo", variante: "secondary" as const },
  };

  it("usa o texto do mapa", () => {
    render(<StatusBadge status={true} mapa={mapa} />);
    expect(screen.getByText("Ativo")).toBeInTheDocument();
  });

  it("mostra o próprio status quando não está no mapa", () => {
    render(<StatusBadge status="pendente" mapa={mapa} />);
    expect(screen.getByText("pendente")).toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("mostra título padrão e descrição opcional", () => {
    render(<EmptyState descricao="Cadastre a primeira espécie" />);
    expect(screen.getByText("Nenhum registro encontrado")).toBeInTheDocument();
    expect(screen.getByText("Cadastre a primeira espécie")).toBeInTheDocument();
  });
});
