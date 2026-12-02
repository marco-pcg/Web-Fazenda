export type TipoCampo =
  | "texto"
  | "numero"
  | "email"
  | "senha"
  | "select"
  | "multiselect"
  | "checkbox"
  | "data"
  | "uuid";

export type Opcao = {
  valor: string;
  rotulo: string;
};

export type Campo = {
  nome: string;
  rotulo: string;
  tipo: TipoCampo;
  obrigatorio?: boolean;
  min?: number;
  max?: number;
  opcoes?: Opcao[];
  placeholder?: string;
};

export type ValorCampo = string | boolean | string[];

export type Valores = Record<string, ValorCampo>;

export type ErrosFormulario = Record<string, string>;

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexUuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function valorVazio(campo: Campo): ValorCampo {
  if (campo.tipo === "checkbox") return false;
  if (campo.tipo === "multiselect") return [];
  return "";
}

export function montarValores(campos: Campo[], iniciais?: Valores): Valores {
  const valores: Valores = {};
  for (const campo of campos) {
    valores[campo.nome] = iniciais?.[campo.nome] ?? valorVazio(campo);
  }
  return valores;
}

function estaVazio(valor: ValorCampo | undefined) {
  if (valor === undefined || valor === false) return true;
  if (Array.isArray(valor)) return valor.length === 0;
  return String(valor).trim() === "";
}

function validarCampo(campo: Campo, valor: ValorCampo | undefined) {
  if (estaVazio(valor)) {
    return campo.obrigatorio ? `${campo.rotulo} é obrigatório` : null;
  }

  if (campo.tipo === "numero") {
    const numero = Number(valor);
    if (Number.isNaN(numero)) return `${campo.rotulo} deve ser um número`;
    if (campo.min !== undefined && numero < campo.min) {
      return `${campo.rotulo} deve ser no mínimo ${campo.min}`;
    }
    if (campo.max !== undefined && numero > campo.max) {
      return `${campo.rotulo} deve ser no máximo ${campo.max}`;
    }
    return null;
  }

  if (campo.tipo === "multiselect" && Array.isArray(valor)) {
    if (campo.min !== undefined && valor.length < campo.min) {
      return `Escolha pelo menos ${campo.min} opção(ões)`;
    }
    return null;
  }

  const texto = String(valor).trim();

  if (campo.tipo === "email" && !regexEmail.test(texto)) {
    return "Informe um e-mail válido";
  }
  if (campo.tipo === "uuid" && !regexUuid.test(texto)) {
    return "Informe um UUID válido";
  }
  if (campo.min !== undefined && texto.length < campo.min) {
    return `${campo.rotulo} deve ter no mínimo ${campo.min} caracteres`;
  }
  if (campo.max !== undefined && texto.length > campo.max) {
    return `${campo.rotulo} deve ter no máximo ${campo.max} caracteres`;
  }
  return null;
}

export function validarFormulario(campos: Campo[], valores: Valores) {
  const erros: ErrosFormulario = {};
  for (const campo of campos) {
    const erro = validarCampo(campo, valores[campo.nome]);
    if (erro) erros[campo.nome] = erro;
  }
  return erros;
}
