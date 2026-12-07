import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EventoClimaticoForm } from "@/components/eventos/EventoClimaticoForm";

const temporadas = [{ valor: "temporada-1", rotulo: "3 - Temporada 3" }];

function renderizar(props: Partial<Parameters<typeof EventoClimaticoForm>[0]> = {}) {
  const onSalvar = vi.fn();
  render(
    <EventoClimaticoForm
      aberto
      temporadas={temporadas}
      onSalvar={onSalvar}
      onFechar={vi.fn()}
      {...props}
    />,
  );
  return onSalvar;
}

function alvosOferecidos() {
  return within(screen.getByLabelText("Alvo *"))
    .getAllByRole("option")
    .map((opcao) => opcao.textContent)
    .filter((texto) => texto !== "Selecione");
}

async function preencher(tipo: string, multiplicador: string) {
  await userEvent.selectOptions(screen.getByLabelText("Tipo *"), tipo);
  await userEvent.type(screen.getByLabelText("Multiplicador *"), multiplicador);
  await userEvent.click(screen.getByRole("button", { name: "Criar evento" }));
}

describe("EventoClimaticoForm - alvos", () => {
  it("bloqueia o alvo até escolher o tipo", () => {
    renderizar();
    expect(screen.getByLabelText("Alvo *")).toBeDisabled();
  });

  it.each([
    ["SECA", ["Água"]],
    ["CHUVA_FORTE", ["Água"]],
    ["GEADA", ["Produtividade"]],
    ["BOA_SAFRA", ["Produtividade"]],
    ["ONDA_CALOR", ["Água", "Produtividade"]],
  ])("%s só oferece %j", async (tipo, esperados) => {
    renderizar();
    await userEvent.selectOptions(screen.getByLabelText("Tipo *"), tipo);
    expect(alvosOferecidos()).toEqual(esperados);
  });

  it("escolhe sozinho o alvo quando só existe um", async () => {
    renderizar();
    await userEvent.selectOptions(screen.getByLabelText("Tipo *"), "GEADA");
    expect(screen.getByLabelText("Alvo *")).toHaveValue("PRODUTIVIDADE");
  });

  it("limpa o alvo ao trocar para um tipo com duas opções", async () => {
    renderizar();
    await userEvent.selectOptions(screen.getByLabelText("Tipo *"), "SECA");
    await userEvent.selectOptions(screen.getByLabelText("Tipo *"), "ONDA_CALOR");
    expect(screen.getByLabelText("Alvo *")).toHaveValue("AGUA");
    await userEvent.selectOptions(screen.getByLabelText("Tipo *"), "BOA_SAFRA");
    expect(screen.getByLabelText("Alvo *")).toHaveValue("PRODUTIVIDADE");
  });

  it("exige escolher o alvo na onda de calor", async () => {
    const onSalvar = renderizar();
    await preencher("ONDA_CALOR", "0.8");
    expect(screen.getByText("Escolha um alvo permitido para este tipo")).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });
});

describe("EventoClimaticoForm - multiplicador", () => {
  it.each([
    ["SECA", "1.2", "Este evento reduz o alvo: o multiplicador deve ser menor que 1"],
    ["GEADA", "1.5", "Este evento reduz o alvo: o multiplicador deve ser menor que 1"],
    ["CHUVA_FORTE", "0.5", "Este evento aumenta o alvo: o multiplicador deve ser maior que 1"],
    ["BOA_SAFRA", "0.9", "Este evento aumenta o alvo: o multiplicador deve ser maior que 1"],
    ["SECA", "1", "O multiplicador não pode ser 1, pois o evento não teria efeito"],
    ["BOA_SAFRA", "1", "O multiplicador não pode ser 1, pois o evento não teria efeito"],
    ["SECA", "0", "O multiplicador deve ser maior que zero"],
    ["BOA_SAFRA", "6", "O multiplicador máximo é 5"],
  ])("%s com %s mostra erro", async (tipo, multiplicador, mensagem) => {
    const onSalvar = renderizar();
    await preencher(tipo, multiplicador);
    expect(screen.getByText(mensagem)).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });

  it("mostra a dica de acordo com o tipo", async () => {
    renderizar();
    await userEvent.selectOptions(screen.getByLabelText("Tipo *"), "CHUVA_FORTE");
    expect(screen.getByText(/use um valor maior que 1/)).toBeInTheDocument();
  });

  it.each([
    ["SECA", "0.7", "AGUA", 0.7],
    ["BOA_SAFRA", "1.3", "PRODUTIVIDADE", 1.3],
  ])("envia %s com %s", async (tipo, multiplicador, alvo, numero) => {
    const onSalvar = renderizar();
    await userEvent.type(screen.getByLabelText("Descrição"), " Seca de verão ");
    await preencher(tipo, multiplicador);
    expect(onSalvar).toHaveBeenCalledWith({
      temporada_id: "temporada-1",
      tipo,
      alvo,
      multiplicador: numero,
      descricao: "Seca de verão",
    });
  });
});

describe("EventoClimaticoForm - temporada e API", () => {
  it("avisa e bloqueia quando não há temporada ativa", () => {
    renderizar({ temporadas: [] });
    expect(screen.getByRole("status")).toHaveTextContent("Nenhuma temporada ativa");
    expect(screen.getByRole("button", { name: "Criar evento" })).toBeDisabled();
  });

  it("mostra o erro 422 da API", () => {
    renderizar({
      erroApi: {
        status: 422,
        mensagem: "Eventos climáticos só podem ser criados em uma temporada ativa.",
      },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("só podem ser criados em uma temporada ativa");
  });
});
