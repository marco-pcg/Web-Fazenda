import { isAxiosError } from "axios";

export type ErroApi = {
  status: number;
  mensagem: string;
  campos?: string[];
};

function mensagensDaApi(dados: unknown): string[] {
  if (!dados || typeof dados !== "object") return [];
  const message = (dados as { message?: unknown }).message;
  if (Array.isArray(message)) return message.map(String);
  if (typeof message === "string") return [message];
  return [];
}

export function traduzirErro(erro: unknown): ErroApi {
  if (!isAxiosError(erro) || !erro.response) {
    return { status: 0, mensagem: "Não foi possível falar com a API" };
  }

  const status = erro.response.status;
  const mensagens = mensagensDaApi(erro.response.data);

  if (status === 400 || status === 422) {
    return {
      status,
      mensagem: mensagens[0] ?? "Dados inválidos",
      campos: mensagens.length > 1 ? mensagens : undefined,
    };
  }
  if (status === 401) {
    return { status, mensagem: "Sessão expirada, faça login novamente" };
  }
  if (status === 403) {
    return { status, mensagem: "Você não tem permissão para isso" };
  }
  if (status === 404) {
    return { status, mensagem: "Registro não encontrado" };
  }
  if (status === 409) {
    return { status, mensagem: mensagens[0] ?? "Registro em conflito" };
  }
  if (status === 429) {
    return { status, mensagem: "Muitas requisições, aguarde um pouco" };
  }
  if (status >= 500) {
    return { status, mensagem: "Não foi possível falar com a API" };
  }
  return { status, mensagem: mensagens[0] ?? "Erro inesperado" };
}
