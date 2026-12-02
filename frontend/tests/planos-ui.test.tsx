import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const { push, replace, refresh } = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace, refresh }),
}));
import { PlanDirectory } from "@/features/planos-plantio/components/plan-directory";
import { CreatePlanForm } from "@/features/planos-plantio/components/create-plan-form";
import { PlanDetails } from "@/features/planos-plantio/components/plan-details";
import { PlanError } from "@/features/planos-plantio/components/plan-error";
import { PLANOS_PATH } from "@/features/planos-plantio/types";
const id = "00000000-0000-4000-8000-000000000001";
const talhaoId = "00000000-0000-4000-8000-000000000002";
const plan = {
  id,
  talhaoId,
  temporada: 1,
  estacao: "primavera",
  criadoEm: "2026-11-30T12:00:00.000Z",
  recomendacao: {
    culturaId: "00000000-0000-4000-8000-000000000003",
    culturaNome: "Milho",
    quantidade: 4,
    areaUsada: 8,
    aguaUsada: 12,
    valorEstimado: 40,
    penalidadeRotacao: false,
  },
};
const fetchMock = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());
describe("planting plan UI", () => {
  it("opens a plot's generation page and a saved plan by their respective IDs", async () => {
    const user = userEvent.setup();
    render(<PlanDirectory />);
    await user.type(screen.getByLabelText(/ID do talhão/), talhaoId);
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(push).toHaveBeenCalledWith(`${PLANOS_PATH}/talhoes/${talhaoId}`);
    await user.type(screen.getByLabelText(/ID do plano/), id);
    await user.click(screen.getByRole("button", { name: "Consultar" }));
    expect(push).toHaveBeenCalledWith(`${PLANOS_PATH}/${id}`);
  });
  it("navigates to the persisted plan returned by creation", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(plan), { status: 201 }),
    );
    render(<CreatePlanForm talhaoId={talhaoId} />);
    expect(
      screen.getByText(/não cria um plantio nem reserva água/),
    ).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: "Gerar recomendação" }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/planos-plantio/talhoes/${talhaoId}`,
      expect.objectContaining({ method: "POST" }),
    );
    expect(replace).toHaveBeenCalledWith(`${PLANOS_PATH}/${id}`);
  });
  it("shows failure without navigating or pretending to create a plan", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ message: "O talhão precisa estar livre." }),
        { status: 409 },
      ),
    );
    render(<CreatePlanForm talhaoId={talhaoId} />);
    await user.click(
      screen.getByRole("button", { name: "Gerar recomendação" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "O talhão precisa estar livre.",
    );
    expect(replace).not.toHaveBeenCalled();
  });
  it("renders the backend's saved recommendation", () => {
    render(<PlanDetails plan={plan} />);
    expect(screen.getByText("Milho")).toBeVisible();
    expect(screen.getByText(/Mudanças posteriores não alteram/)).toBeVisible();
    expect(screen.getByText("Não")).toBeVisible();
  });
  it("offers sign-in for a protected backend response and retry for outages", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <PlanError status={401} message="Entre na sua conta." />,
    );
    expect(
      screen.getByRole("link", { name: "Entrar na minha conta" }),
    ).toHaveAttribute("href", "/auth/login");
    rerender(<PlanError status={503} message="Indisponível" />);
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(refresh).toHaveBeenCalledOnce();
  });
});
