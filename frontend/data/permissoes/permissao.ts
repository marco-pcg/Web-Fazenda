import type { Campo, Valores } from "@/data/formulario";

export type PermissaoApi = {
  id: string;
  nome: string;
  descricao?: string | null;
  modulo: string;
  acao: string;
};

export type Permissao = {
  id: string;
  nome: string;
  descricao: string;
  modulo: string;
  acao: string;
};

export type PermissaoPayload = {
  nome: string;
  descricao: string;
  modulo: string;
  acao: string;
};

export function paraPermissao(api: PermissaoApi): Permissao {
  return {
    id: api.id,
    nome: api.nome,
    descricao: api.descricao ?? "",
    modulo: api.modulo,
    acao: api.acao,
  };
}

export function paraPermissaoPayload(valores: Valores): PermissaoPayload {
  return {
    nome: String(valores.nome).trim(),
    descricao: String(valores.descricao).trim(),
    modulo: String(valores.modulo).trim(),
    acao: String(valores.acao).trim(),
  };
}

export function paraValoresPermissao(permissao: Permissao): Valores {
  return {
    nome: permissao.nome,
    descricao: permissao.descricao,
    modulo: permissao.modulo,
    acao: permissao.acao,
  };
}

export const valoresNovaPermissao: Valores = {
  nome: "",
  descricao: "",
  modulo: "",
  acao: "",
};

export const camposPermissao: Campo[] = [
  {
    nome: "nome",
    rotulo: "Nome",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "usuarios:listar",
  },
  {
    nome: "descricao",
    rotulo: "Descrição",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "Permite listar usuários",
  },
  {
    nome: "modulo",
    rotulo: "Módulo",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "usuarios",
  },
  {
    nome: "acao",
    rotulo: "Ação",
    tipo: "texto",
    obrigatorio: true,
    placeholder: "listar",
  },
];
