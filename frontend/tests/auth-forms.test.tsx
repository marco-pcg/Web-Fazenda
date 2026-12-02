import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const { replace, refresh } = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, refresh }) }));
import {
  LoginForm,
  RegistrationForm,
} from "@/features/auth/components/auth-forms";
import { SessionControls } from "@/features/auth/components/session-controls";
import { ContextProvider } from "@/components/providers/context-provider";

const fetchMock = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());
describe("authentication UI", () => {
  it("submits credentials to the same-origin route and refreshes the authenticated workspace", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ user: {} }), { status: 200 }),
    );
    render(<LoginForm />);
    await user.type(screen.getByLabelText(/E-mail/), "ana@example.com");
    await user.type(screen.getByLabelText(/Senha/), "secret123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "ana@example.com", senha: "secret123" }),
      }),
    );
    expect(replace).toHaveBeenCalledWith("/");
    expect(refresh).toHaveBeenCalledOnce();
  });
  it("keeps the user on login when the server rejects credentials", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: "Credenciais incorretas." }), {
        status: 401,
      }),
    );
    render(<LoginForm />);
    await user.type(screen.getByLabelText(/E-mail/), "ana@example.com");
    await user.type(screen.getByLabelText(/Senha/), "secret123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Credenciais incorretas.",
    );
    expect(replace).not.toHaveBeenCalled();
  });
  it("offers no role selection and shows registration success separately from login", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({}), { status: 201 }),
    );
    render(<RegistrationForm />);
    expect(screen.queryByLabelText(/perfil/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/turma/i)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/Nome/), "Ana");
    await user.type(screen.getByLabelText(/E-mail/), "ana@example.com");
    await user.type(screen.getByLabelText(/Senha/), "secret123");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Conta criada.",
    );
    expect(
      screen.getByRole("link", { name: "Entrar na minha conta" }),
    ).toHaveAttribute("href", "/auth/login");
    expect(replace).not.toHaveBeenCalled();
  });
  it("ends an expired session when the tab regains focus", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({}), { status: 401 }),
    );
    render(
      <ContextProvider
        initialUser={{
          id: "user",
          email: "ana@example.com",
          perfil: "aluno",
          permissoes: [],
        }}
      >
        <SessionControls />
      </ContextProvider>,
    );
    window.dispatchEvent(new Event("focus"));
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/auth/login"));
    expect(refresh).toHaveBeenCalledOnce();
  });
  it("clears the session before leaving the authenticated UI", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({}), { status: 200 }),
    );
    render(
      <ContextProvider
        initialUser={{
          id: "user",
          email: "ana@example.com",
          perfil: "aluno",
          permissoes: [],
        }}
      >
        <SessionControls />
      </ContextProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/logout",
      expect.objectContaining({ method: "POST" }),
    );
    expect(replace).toHaveBeenCalledWith("/auth/login");
    expect(refresh).toHaveBeenCalledOnce();
  });
});
