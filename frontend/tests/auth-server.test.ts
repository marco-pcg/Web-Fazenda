import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const { getCookie, setCookie } = vi.hoisted(() => ({
  getCookie: vi.fn(),
  setCookie: vi.fn(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: getCookie, set: setCookie }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
import { POST as login } from "@/app/api/auth/login/route";
import { POST as register } from "@/app/api/auth/registro/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { requireUser, SESSION_COOKIE, tokenLifetime } from "@/lib/auth/server";

const user = {
  id: "user-id",
  email: "ana@example.com",
  perfil: "aluno",
  permissoes: ["fazendas:listar"],
};
const fetchMock = vi.fn();
const jwt = () =>
  `header.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 86400 })).toString("base64url")}.signature`;
function request(
  path: string,
  body?: unknown,
  origin = "http://localhost:3001",
) {
  return new Request(`http://localhost:3001/api/auth/${path}`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  getCookie.mockReturnValue(undefined);
});
afterEach(() => vi.unstubAllGlobals());

describe("authentication routes", () => {
  it("uses the browser-facing host when Next's internal URL uses localhost", async () => {
    const response = await logout(
      new Request("http://localhost:3001/api/auth/logout", {
        method: "POST",
        headers: { Host: "127.0.0.1:3001", Origin: "http://127.0.0.1:3001" },
      }),
    );
    expect(response.status).toBe(200);
    const foreign = await logout(
      new Request("http://localhost:3001/api/auth/logout", {
        method: "POST",
        headers: { Host: "127.0.0.1:3001", Origin: "https://foreign.example" },
      }),
    );
    expect(foreign.status).toBe(403);
  });
  it("verifies login with the backend and stores the JWT only in an HttpOnly cookie", async () => {
    const token = jwt();
    fetchMock
      .mockResolvedValueOnce(json({ access_token: token }))
      .mockResolvedValueOnce(json({ ...user, access_token: token }));
    const response = await login(
      request("login", { email: user.email, senha: "secret123" }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(setCookie).toHaveBeenCalledWith(
      SESSION_COOKIE,
      token,
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: expect.any(Number),
      }),
    );
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe(
      `Bearer ${token}`,
    );
  });
  it("does not establish a session when backend token validation fails", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ access_token: jwt() }))
      .mockResolvedValueOnce(json({ message: "Não autorizado" }, 401));
    const response = await login(
      request("login", { email: user.email, senha: "secret123" }),
    );
    expect(response.status).toBe(401);
    expect(setCookie).not.toHaveBeenCalled();
  });
  it("shows incorrect credential errors without setting a cookie", async () => {
    fetchMock.mockResolvedValueOnce(
      json({ message: "Credenciais incorretas." }, 401),
    );
    const response = await login(
      request("login", { email: user.email, senha: "wrong123" }),
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      message: "Credenciais incorretas.",
    });
    expect(setCookie).not.toHaveBeenCalled();
  });
  it("rejects malformed credentials before contacting the backend", async () => {
    const response = await login(
      request("login", { email: "invalid", senha: "123" }),
    );
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("forwards only public registration fields and does not log in implicitly", async () => {
    fetchMock.mockResolvedValueOnce(json({ id: "new-user" }, 201));
    const response = await register(
      request("registro", {
        nome: "Ana",
        email: user.email,
        senha: "secret123",
        perfil_id: "admin",
        turma_id: "other-class",
      }),
    );
    expect(response.status).toBe(201);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      nome: "Ana",
      email: user.email,
      senha: "secret123",
    });
    expect(setCookie).not.toHaveBeenCalled();
  });
  it("preserves duplicate-email and rate-limit statuses", async () => {
    for (const status of [409, 429]) {
      fetchMock.mockResolvedValueOnce(
        json({ message: "Tente novamente mais tarde." }, status),
      );
      expect(
        (
          await register(
            request("registro", {
              nome: "Ana",
              email: user.email,
              senha: "secret123",
            }),
          )
        ).status,
      ).toBe(status);
    }
  });
  it("blocks cross-origin session changes", async () => {
    for (const handler of [login, register, logout]) {
      expect(
        (await handler(request("login", {}, "https://untrusted.example")))
          .status,
      ).toBe(403);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    expect(setCookie).not.toHaveBeenCalled();
  });
  it("restores the user from the cookie without exposing the JWT", async () => {
    getCookie.mockReturnValue({ value: jwt() });
    fetchMock.mockResolvedValueOnce(json(user));
    expect(await (await me()).json()).toEqual({ user });
  });
  it("clears expired sessions but keeps the cookie during a temporary backend outage", async () => {
    getCookie.mockReturnValue({ value: jwt() });
    fetchMock.mockResolvedValueOnce(json({ message: "Expired" }, 401));
    expect((await me()).status).toBe(401);
    expect(setCookie).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "",
      expect.objectContaining({ maxAge: 0 }),
    );
    setCookie.mockClear();
    fetchMock.mockRejectedValueOnce(new Error("network"));
    expect((await me()).status).toBe(503);
    expect(setCookie).not.toHaveBeenCalled();
  });
  it("logs out locally without inventing a backend logout endpoint", async () => {
    expect((await logout(request("logout"))).status).toBe(200);
    expect(setCookie).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "",
      expect.objectContaining({ maxAge: 0 }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("redirects guests away from protected pages", async () => {
    await expect(requireUser()).rejects.toThrow("REDIRECT:/auth/login");
  });
  it("does not treat backend outages as signed-out sessions", async () => {
    getCookie.mockReturnValue({ value: jwt() });
    fetchMock.mockRejectedValueOnce(new Error("network"));
    await expect(requireUser()).rejects.toThrow(
      "Não foi possível verificar sua sessão",
    );
  });
  it("rejects malformed or expired token expirations", () => {
    expect(() => tokenLifetime("invalid")).toThrow();
    expect(() =>
      tokenLifetime(`a.${Buffer.from('{"exp":1}').toString("base64url")}.c`),
    ).toThrow();
  });
});
