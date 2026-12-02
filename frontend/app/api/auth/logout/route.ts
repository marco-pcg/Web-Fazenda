import { cookies } from "next/headers";
import {
  assertSameOrigin,
  authFailure,
  authJson,
  cookieOptions,
  SESSION_COOKIE,
} from "@/lib/auth/server";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    (await cookies()).set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return authJson({ message: "Sessão encerrada." });
  } catch (error) {
    return authFailure(error);
  }
}
