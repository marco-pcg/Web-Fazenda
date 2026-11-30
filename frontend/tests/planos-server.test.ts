import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const { getCookie } = vi.hoisted(() => ({ getCookie: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: getCookie }) }));
import { POST } from "@/app/api/planos-plantio/talhoes/[talhaoId]/route";
import { GET } from "@/app/api/planos-plantio/[id]/route";
import { parsePlano } from "@/features/planos-plantio/types";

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
const context = { params: Promise.resolve({ talhaoId }) };
const request = () =>
  new Request(`http://localhost:3001/api/planos-plantio/talhoes/${talhaoId}`, {
    method: "POST",
    headers: { Origin: "http://localhost:3001" },
  });
const read = (value = id) =>
  GET(new Request(`http://localhost:3001/api/planos-plantio/${value}`), {
    params: Promise.resolve({ id: value }),
  });
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  getCookie.mockReturnValue({ value: "opaque-session-token" });
});
afterEach(() => vi.unstubAllGlobals());

describe("planting plan API integration", () => {
  it("creates a plan through the exact backend endpoint and forwards only the cookie token", async () => {
    fetchMock.mockResolvedValueOnce(json(plan, 201));
    const response = await POST(request(), context);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(plan);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://127.0.0.1:3000/desafios-otimizacao/planos-plantio/talhoes/${talhaoId}`,
      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          Authorization: "Bearer opaque-session-token",
        },
      }),
    );
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
  it("retrieves the saved plan without recomputing it", async () => {
    fetchMock.mockResolvedValueOnce(json(plan));
    const response = await read();
    expect(await response.json()).toEqual(plan);
    expect(fetchMock.mock.calls[0][0]).toBe(
      `http://127.0.0.1:3000/desafios-otimizacao/planos-plantio/${id}`,
    );
    expect(fetchMock.mock.calls[0][1].method).toBe("GET");
  });
  it("does not fabricate a session in open-access mode", async () => {
    getCookie.mockReturnValue(undefined);
    expect((await POST(request(), context)).status).toBe(401);
    expect((await read()).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects invalid IDs before contacting the backend", async () => {
    expect((await read("not-a-uuid")).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects cross-origin plan creation", async () => {
    const foreign = new Request(request().url, {
      method: "POST",
      headers: { Origin: "https://other.example" },
    });
    expect((await POST(foreign, context)).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it.each([401, 403, 404, 409, 422, 429])(
    "preserves backend status %i",
    async (status) => {
      fetchMock.mockResolvedValueOnce(
        json({ message: "backend detail" }, status),
      );
      const response = await POST(request(), context);
      expect(response.status).toBe(status);
      expect(await response.text()).not.toContain("backend detail");
    },
  );
  it("reports network failures and server failures without leaking backend details", async () => {
    fetchMock.mockRejectedValueOnce(new Error("secret database host"));
    expect((await read()).status).toBe(503);
    fetchMock.mockResolvedValueOnce(json({ message: "secret" }, 500));
    const response = await read();
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("secret");
  });
  it("rejects an invalid or mismatched success payload", async () => {
    fetchMock.mockResolvedValueOnce(json({ id }));
    expect((await read()).status).toBe(502);
    fetchMock.mockResolvedValueOnce(json({ ...plan, id: talhaoId }));
    expect((await read()).status).toBe(502);
    expect(
      parsePlano({
        ...plan,
        recomendacao: { ...plan.recomendacao, quantidade: "4" },
      }),
    ).toBeNull();
  });
});
