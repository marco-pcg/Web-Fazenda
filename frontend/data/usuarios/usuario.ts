import type { ErrosFormulario } from "@/data/formulario";

export type UsuarioSistemaApi = {
  id: string;
  nome: string;
  email: string;
  perfil_id?: string | null;
  perfil_nome?: string | null;
  turma_id?: string | null;
  turma_nome?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type UsuarioSistema = {
  id: string;
  nome: string;
  email: string;
  perfilId: string | null;
  perfilNome: string;
  turmaId: string | null;
  turmaNome: string;
};

export type UsuarioFormValores = {
  nome: string;
  email: string;
  senha: string;
  perfilId: string;
  turmaId: string;
};

export type UsuarioCreatePayload = {
  nome: string;
  email: string;
  senha: string;
  perfil_id?: string;
  turma_id?: string;
};

export type UsuarioUpdatePayload = Partial<UsuarioCreatePayload>;

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexUuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function paraUsuarioSistema(api: UsuarioSistemaApi): UsuarioSistema {
  return {
    id: api.id,
    nome: api.nome,
    email: api.email,
    perfilId: api.perfil_id ?? null,
    perfilNome: api.perfil_nome ?? "",
    turmaId: api.turma_id ?? null,
    turmaNome: api.turma_nome ?? "",
  };
}

export function paraValoresUsuario(usuario?: UsuarioSistema | null): UsuarioFormValores {
  return {
    nome: usuario?.nome ?? "",
    email: usuario?.email ?? "",
    senha: "",
    perfilId: usuario?.perfilId ?? "",
    turmaId: usuario?.turmaId ?? "",
  };
}

export function validarUsuarioForm(
  valores: UsuarioFormValores,
  editando: boolean,
): ErrosFormulario {
  const erros: ErrosFormulario = {};

  if (!valores.nome.trim()) {
    erros.nome = "Nome é obrigatório";
  }

  const email = valores.email.trim();
  if (!email) {
    erros.email = "E-mail é obrigatório";
  } else if (!regexEmail.test(email)) {
    erros.email = "Informe um e-mail válido";
  }

  if (!editando) {
    if (!valores.senha) {
      erros.senha = "Senha é obrigatória";
    } else if (valores.senha.length < 6) {
      erros.senha = "Senha deve ter no mínimo 6 caracteres";
    }
  } else if (valores.senha && valores.senha.length < 6) {
    erros.senha = "Senha deve ter no mínimo 6 caracteres";
  }

  if (valores.perfilId.trim() && !regexUuid.test(valores.perfilId.trim())) {
    erros.perfilId = "Informe um UUID válido";
  }

  if (valores.turmaId.trim() && !regexUuid.test(valores.turmaId.trim())) {
    erros.turmaId = "Informe um UUID válido";
  }

  return erros;
}

export function paraUsuarioCreatePayload(
  valores: UsuarioFormValores,
): UsuarioCreatePayload {
  const payload: UsuarioCreatePayload = {
    nome: valores.nome.trim(),
    email: valores.email.trim(),
    senha: valores.senha,
  };
  if (valores.perfilId.trim()) payload.perfil_id = valores.perfilId.trim();
  if (valores.turmaId.trim()) payload.turma_id = valores.turmaId.trim();
  return payload;
}

export function paraUsuarioUpdatePayload(
  valores: UsuarioFormValores,
): UsuarioUpdatePayload {
  const payload: UsuarioUpdatePayload = {
    nome: valores.nome.trim(),
    email: valores.email.trim(),
  };
  if (valores.senha) payload.senha = valores.senha;
  if (valores.perfilId.trim()) payload.perfil_id = valores.perfilId.trim();
  if (valores.turmaId.trim()) payload.turma_id = valores.turmaId.trim();
  return payload;
}
