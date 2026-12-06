import type { Campo, Valores } from "@/data/formulario";
import {
  paraPermissao,
  type Permissao,
  type PermissaoApi,
} from "@/data/permissoes/permissao";

export type PerfilApi = {
  id: string;
  nome: string;
  ativo: boolean;
  permissoes?: PermissaoApi[];
};

export type Perfil = {
  id: string;
  nome: string;
  ativo: boolean;
};

export type PerfilDetalhe = Perfil & {
  permissoes: Permissao[];
};

export type PerfilPayload = {
  nome: string;
  ativo: boolean;
};

export function paraPerfil(api: PerfilApi): Perfil {
  return {
    id: api.id,
    nome: api.nome,
    ativo: Boolean(api.ativo),
  };
}

export function paraPerfilDetalhe(api: PerfilApi): PerfilDetalhe {
  return {
    ...paraPerfil(api),
    permissoes: (api.permissoes ?? []).map(paraPermissao),
  };
}

export function paraPerfilPayload(valores: Valores): PerfilPayload {
  return {
    nome: String(valores.nome).trim(),
    ativo: valores.ativo === true,
  };
}

export function paraValoresPerfil(perfil: Perfil): Valores {
  return {
    nome: perfil.nome,
    ativo: perfil.ativo,
  };
}

export const valoresNovoPerfil: Valores = {
  nome: "",
  ativo: true,
};

export const camposPerfil: Campo[] = [
  {
    nome: "nome",
    rotulo: "Nome",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "coordenador",
  },
  {
    nome: "ativo",
    rotulo: "Ativo",
    tipo: "checkbox",
  },
];
