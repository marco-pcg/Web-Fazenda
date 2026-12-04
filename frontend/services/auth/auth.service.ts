import { api } from "@/lib/api/client";
import type { RegistroPayload, UsuarioApi } from "@/data/auth/usuario";

async function login(email: string, senha: string) {
  const resposta = await api.post<{ access_token: string }>("/auth/login", {
    email,
    senha,
  });
  return resposta.data.access_token;
}

async function me() {
  const resposta = await api.get<UsuarioApi>("/auth/me");
  return resposta.data;
}

async function registro(dados: RegistroPayload) {
  const resposta = await api.post("/auth/registro", dados);
  return { status: resposta.status, dados: resposta.data };
}

export const authService = { login, me, registro };
