import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { isSessionUser, type SessionUser } from "./types";

export const SESSION_COOKIE = "fazenda_session";
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
export class AuthError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export function authJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export function assertSameOrigin(request: Request) {
  // Next's internal URL can use localhost even when the browser addresses 127.0.0.1.
  // Match the browser-facing Host, while still rejecting foreign origins.
  const expected = new URL(request.url);
  const host = request.headers.get("host");
  if (host) expected.host = host;
  if (request.headers.get("origin") !== expected.origin)
    throw new AuthError("Origem da solicitação inválida.", 403);
}
export async function readCredentials(request: Request, register = false) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new AuthError("Envie os dados em JSON.", 415);
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    throw new AuthError("Dados inválidos.", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new AuthError("Dados inválidos.", 400);
  if (
    typeof body.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
    typeof body.senha !== "string" ||
    body.senha.length < 6
  )
    throw new AuthError(
      "Informe um e-mail válido e uma senha com pelo menos 6 caracteres.",
      400,
    );
  if (register && (typeof body.nome !== "string" || !body.nome.trim()))
    throw new AuthError("Informe seu nome.", 400);
  // Public registration never forwards profile IDs or other privileged fields.
  return {
    email: body.email.trim(),
    senha: body.senha,
    ...(register ? { nome: (body.nome as string).trim() } : {}),
  };
}
export async function backendAuth(
  path: "/auth/login" | "/auth/registro" | "/auth/me",
  options: { body?: unknown; token?: string } = {},
): Promise<unknown> {
  const base = process.env.BACKEND_URL ?? "http://127.0.0.1:3000";
  let response: Response;
  try {
    response = await fetch(`${base.replace(/\/$/, "")}${path}`, {
      method: options.body ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new AuthError(
      "Não foi possível conectar ao serviço de autenticação. Tente novamente.",
      503,
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status >= 500)
      throw new AuthError(
        "O serviço de autenticação está indisponível. Tente novamente.",
        503,
      );
    const message = data && typeof data === "object" ? data.message : null;
    const detail =
      typeof message === "string"
        ? message
        : Array.isArray(message) &&
            message.every((item) => typeof item === "string")
          ? message.join(" ")
          : "Não foi possível concluir a autenticação.";
    throw new AuthError(detail, response.status);
  }
  return data;
}
export async function verifyToken(token: string): Promise<SessionUser> {
  const user = await backendAuth("/auth/me", { token });
  if (!isSessionUser(user))
    throw new AuthError("Resposta de autenticação inválida.", 502);
  // Return only the validated user fields, never a token or backend extras.
  return {
    id: user.id,
    email: user.email,
    perfil: user.perfil,
    permissoes: user.permissoes,
  };
}
export function tokenLifetime(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error();
    const { exp } = JSON.parse(Buffer.from(parts[1], "base64url").toString());
    const remaining = Math.floor(exp - Date.now() / 1000);
    if (!Number.isFinite(exp) || remaining <= 0) throw new Error();
    return Math.min(remaining, 86400);
  } catch {
    throw new AuthError("Resposta de autenticação inválida.", 502);
  }
}
export function authFailure(error: unknown) {
  return authJson(
    {
      message:
        error instanceof AuthError
          ? error.message
          : "Não foi possível concluir a autenticação.",
    },
    error instanceof AuthError ? error.status : 500,
  );
}
export const getSession = cache(
  async (): Promise<{ user: SessionUser | null; unavailable: boolean }> => {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return { user: null, unavailable: false };
    try {
      return { user: await verifyToken(token), unavailable: false };
    } catch (error) {
      if (error instanceof AuthError && error.status === 401)
        return { user: null, unavailable: false };
      return { user: null, unavailable: true };
    }
  },
);
export async function requireUser() {
  const session = await getSession();
  if (session.unavailable)
    throw new Error("Não foi possível verificar sua sessão. Tente novamente.");
  if (!session.user) redirect("/auth/login");
  return session.user;
}
