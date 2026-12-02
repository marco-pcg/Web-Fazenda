import { cookies } from "next/headers";
import {
  authFailure,
  authJson,
  AuthError,
  cookieOptions,
  SESSION_COOKIE,
  verifyToken,
} from "@/lib/auth/server";

export async function GET() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return authJson({ message: "Sessão não iniciada." }, 401);
  try {
    return authJson({ user: await verifyToken(token) });
  } catch (error) {
    if (error instanceof AuthError && error.status === 401)
      store.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return authFailure(error);
  }
}
