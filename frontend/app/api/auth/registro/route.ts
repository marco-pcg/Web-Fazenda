import {
  assertSameOrigin,
  authFailure,
  authJson,
  backendAuth,
  readCredentials,
} from "@/lib/auth/server";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const credentials = await readCredentials(request, true);
    await backendAuth("/auth/registro", { body: credentials });
    // Registration does not authenticate: the backend returns a user, not a JWT.
    return authJson(
      { message: "Conta criada. Entre com seu e-mail e senha." },
      201,
    );
  } catch (error) {
    return authFailure(error);
  }
}
