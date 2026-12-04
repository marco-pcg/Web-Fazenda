export type Usuario = {
  sub: string;
  email: string;
  perfil: string;
  permissoes: string[];
  turma_id: string | null;
};

export type UsuarioApi = {
  id?: string;
  sub?: string;
  email: string;
  perfil: string;
  permissoes?: string[];
  turma_id?: string | null;
};

export type RegistroPayload = {
  nome: string;
  email: string;
  senha: string;
  perfil_id?: string;
  turma_id?: string;
};

export function lerPayloadDoToken(token: string): Partial<UsuarioApi> {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(parte));
  } catch {
    return {};
  }
}

export function paraUsuario(api: UsuarioApi, token: string): Usuario {
  const payload = lerPayloadDoToken(token);
  return {
    sub: api.sub ?? api.id ?? payload.sub ?? "",
    email: api.email,
    perfil: api.perfil,
    permissoes: api.permissoes ?? payload.permissoes ?? [],
    turma_id: api.turma_id ?? payload.turma_id ?? null,
  };
}
