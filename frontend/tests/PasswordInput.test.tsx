import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PasswordInput } from "@/components/shared/PasswordInput";

describe("PasswordInput", () => {
  it("inicia ocultando a senha com botão acessível", () => {
    render(<PasswordInput placeholder="Digite sua senha" />);

    const campo = screen.getByPlaceholderText("Digite sua senha");
    const botao = screen.getByRole("button", { name: "Mostrar senha" });

    expect(campo).toHaveAttribute("type", "password");
    expect(botao).toHaveAttribute("aria-pressed", "false");
  });

  it("alterna entre mostrar e ocultar senha ao clicar no botão", async () => {
    const user = userEvent.setup();
    render(<PasswordInput placeholder="Senha" />);

    const campo = screen.getByPlaceholderText("Senha");
    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));

    expect(campo).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Ocultar senha" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(campo).toHaveAttribute("type", "password");
  });

  it("repassa digitação e desabilita o botão quando disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <PasswordInput placeholder="Senha" onChange={onChange} />,
    );

    await user.type(screen.getByPlaceholderText("Senha"), "123456");
    expect(onChange).toHaveBeenCalled();

    rerender(<PasswordInput placeholder="Senha" disabled />);
    expect(screen.getByRole("button", { name: "Mostrar senha" })).toBeDisabled();
  });
});
