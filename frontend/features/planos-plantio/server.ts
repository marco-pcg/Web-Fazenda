import { cookies } from "next/headers";
import { AuthError, SESSION_COOKIE } from "@/lib/auth/server";
import { isUUID, parsePlano, PLANOS_PATH } from "./types";

export async function requestPlano(operation: "create" | "read", id: string) {
  if (!isUUID(id)) throw new AuthError("Informe um ID válido.", 400);
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token)
    throw new AuthError(
      "Entre na sua conta para acessar os planos de plantio.",
      401,
    );
  const path =
    operation === "create"
      ? `${PLANOS_PATH}/talhoes/${id}`
      : `${PLANOS_PATH}/${id}`;
  let response: Response;
  try {
    response = await fetch(
      `${(process.env.BACKEND_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "")}${path}`,
      {
        method: operation === "create" ? "POST" : "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      },
    );
  } catch {
    throw new AuthError(
      "Não foi possível conectar ao serviço de planejamento. Tente novamente.",
      503,
    );
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const messages: Record<number, string> = {
      401: "Sua sessão expirou. Entre novamente para continuar.",
      403: "Você não tem permissão para acessar este plano.",
      404: "Plano ou talhão não encontrado.",
      409: "O talhão precisa estar livre para gerar um plano.",
      422: "Nenhuma cultura cabe nos recursos disponíveis nesta estação.",
      429: "Muitas solicitações. Aguarde um pouco e tente novamente.",
    };
    throw new AuthError(
      messages[response.status] ??
        "Não foi possível concluir a operação. Tente novamente.",
      response.status >= 500 ? 503 : response.status,
    );
  }
  const plan = parsePlano(body);
  if (!plan)
    throw new AuthError(
      "O serviço retornou um plano inválido. Tente novamente.",
      502,
    );
  if (
    (operation === "read" && plan.id !== id) ||
    (operation === "create" && plan.talhaoId !== id)
  )
    throw new AuthError(
      "O serviço retornou um plano diferente do solicitado.",
      502,
    );
  return plan;
}
