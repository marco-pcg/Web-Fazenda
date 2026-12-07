import type { ErrosFormulario, Opcao } from "@/data/formulario";

export type TipoEvento = "SECA" | "CHUVA_FORTE" | "GEADA" | "ONDA_CALOR" | "BOA_SAFRA";
export type AlvoEvento = "AGUA" | "PRODUTIVIDADE";
export type StatusEvento = "ATIVO" | "ENCERRADO";

export type EventoApi = {
  id: string;
  temporada_id: string;
  turma_id: string;
  tipo: TipoEvento;
  alvo: AlvoEvento;
  multiplicador: number | string;
  descricao: string | null;
  status: StatusEvento;
  created_at: string;
};

export type Evento = {
  id: string;
  temporadaId: string;
  turmaId: string;
  tipo: TipoEvento;
  alvo: AlvoEvento;
  multiplicador: number;
  descricao: string;
  status: StatusEvento;
  criadoEm: string;
};

export type EventoPayload = {
  temporada_id: string;
  tipo: TipoEvento;
  alvo: AlvoEvento;
  multiplicador: number;
  descricao?: string;
};

export type ValoresEvento = {
  temporada_id: string;
  tipo: string;
  alvo: string;
  multiplicador: string;
  descricao: string;
};

export const regrasEvento: Record<TipoEvento, { alvos: AlvoEvento[]; aumenta: boolean }> = {
  SECA: { alvos: ["AGUA"], aumenta: false },
  CHUVA_FORTE: { alvos: ["AGUA"], aumenta: true },
  GEADA: { alvos: ["PRODUTIVIDADE"], aumenta: false },
  ONDA_CALOR: { alvos: ["AGUA", "PRODUTIVIDADE"], aumenta: false },
  BOA_SAFRA: { alvos: ["PRODUTIVIDADE"], aumenta: true },
};

export const opcoesTipoEvento: Opcao[] = [
  { valor: "SECA", rotulo: "Seca" },
  { valor: "CHUVA_FORTE", rotulo: "Chuva forte" },
  { valor: "GEADA", rotulo: "Geada" },
  { valor: "ONDA_CALOR", rotulo: "Onda de calor" },
  { valor: "BOA_SAFRA", rotulo: "Boa safra" },
];

export const opcoesAlvoEvento: Opcao[] = [
  { valor: "AGUA", rotulo: "Água" },
  { valor: "PRODUTIVIDADE", rotulo: "Produtividade" },
];

export const opcoesStatusEvento: Opcao[] = [
  { valor: "ATIVO", rotulo: "Ativo" },
  { valor: "ENCERRADO", rotulo: "Encerrado" },
];

export function rotuloDe(opcoes: Opcao[], valor: string) {
  return opcoes.find((opcao) => opcao.valor === valor)?.rotulo ?? valor;
}

export function alvosPermitidos(tipo: string): AlvoEvento[] {
  return regrasEvento[tipo as TipoEvento]?.alvos ?? [];
}

export function alvoAoMudarTipo(tipo: string, alvoAtual: string) {
  const alvos = alvosPermitidos(tipo);
  if (alvos.length === 1) return alvos[0];
  return alvos.includes(alvoAtual as AlvoEvento) ? alvoAtual : "";
}

export function dicaMultiplicador(tipo: string) {
  const regra = regrasEvento[tipo as TipoEvento];
  if (!regra) return "Escolha o tipo para ver a regra do multiplicador.";
  return regra.aumenta
    ? "Este evento aumenta o alvo: use um valor maior que 1 (até 5)."
    : "Este evento reduz o alvo: use um valor maior que 0 e menor que 1.";
}

export function validarEvento(valores: ValoresEvento): ErrosFormulario {
  const erros: ErrosFormulario = {};
  const regra = regrasEvento[valores.tipo as TipoEvento];

  if (!valores.temporada_id) erros.temporada_id = "Escolha uma temporada ativa";
  if (!regra) erros.tipo = "Escolha o tipo do evento";
  if (regra && !regra.alvos.includes(valores.alvo as AlvoEvento)) {
    erros.alvo = "Escolha um alvo permitido para este tipo";
  }

  const texto = valores.multiplicador.trim();
  const multiplicador = Number(texto);
  if (texto === "" || Number.isNaN(multiplicador)) {
    erros.multiplicador = "O multiplicador deve ser um número";
  } else if (multiplicador <= 0) {
    erros.multiplicador = "O multiplicador deve ser maior que zero";
  } else if (multiplicador > 5) {
    erros.multiplicador = "O multiplicador máximo é 5";
  } else if (multiplicador === 1) {
    erros.multiplicador = "O multiplicador não pode ser 1, pois o evento não teria efeito";
  } else if (regra?.aumenta && multiplicador < 1) {
    erros.multiplicador = "Este evento aumenta o alvo: o multiplicador deve ser maior que 1";
  } else if (regra && !regra.aumenta && multiplicador > 1) {
    erros.multiplicador = "Este evento reduz o alvo: o multiplicador deve ser menor que 1";
  }

  if (valores.descricao.trim().length > 200) {
    erros.descricao = "A descrição deve ter no máximo 200 caracteres";
  }
  return erros;
}

export function paraEventoPayload(valores: ValoresEvento): EventoPayload {
  const descricao = valores.descricao.trim();
  return {
    temporada_id: valores.temporada_id,
    tipo: valores.tipo as TipoEvento,
    alvo: valores.alvo as AlvoEvento,
    multiplicador: Number(valores.multiplicador),
    descricao: descricao === "" ? undefined : descricao,
  };
}

export function paraEvento(api: EventoApi): Evento {
  return {
    id: api.id,
    temporadaId: api.temporada_id,
    turmaId: api.turma_id,
    tipo: api.tipo,
    alvo: api.alvo,
    multiplicador: Number(api.multiplicador),
    descricao: api.descricao ?? "",
    status: api.status,
    criadoEm: api.created_at,
  };
}

export function efeitoEvento(multiplicador: number) {
  const percentual = Math.round((multiplicador - 1) * 100);
  return `${percentual > 0 ? "+" : ""}${percentual}%`;
}
