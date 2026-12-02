import { cookies } from "next/headers";
import {
  assertSameOrigin,
  authFailure,
  authJson,
  AuthError,
  backendAuth,
  cookieOptions,
  readCredentials,
  SESSION_COOKIE,
  tokenLifetime,
  verifyToken,
} from "@/lib/auth/server";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const credentials = await readCredentials(request);
    const result = await backendAuth("/auth/login", { body: credentials });
    if (
      !result ||
      typeof result !== "object" ||
      !("access_token" in result) ||
      typeof result.access_token !== "string"
    )
      throw new AuthError("Resposta de autenticação inválida.", 502);
    const token = result.access_token;
    const user = await verifyToken(token);
    (await cookies()).set(SESSION_COOKIE, token, {
      ...cookieOptions,
      maxAge: tokenLifetime(token),
    });
    return authJson({ user });
  } catch (error) {
    return authFailure(error);
  }
}
