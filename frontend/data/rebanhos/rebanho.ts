import type { Campo, ErrosFormulario, Opcao, Valores } from "@/data/formulario";
import type { ErroApi } from "@/lib/api/erros";

export type SaudeRebanho = "SAUDAVEL" | "SUBNUTRIDO";

export type RebanhoApi = {
  id: string;
  fazenda_id: string;
  especie_id: string;
  quantidade: number | string;
  saude: SaudeRebanho;
  ultima_alimentacao_em: string | null;
};

export type Rebanho = {
  id: string;
  fazendaId: string;
  especieId: string;
  quantidade: number;
  saude: SaudeRebanho;
  ultimaAlimentacao: string | null;
};

export type RebanhoPayload = {
  fazenda_id: string;
  especie_id: string;
  quantidade: number;
};

export type ResultadoAlimentacao = {
  rebanho_id: string;
  racao_necessaria: number;
  racao_fornecida: number;
  proporcao_atendida: number;
  saude: SaudeRebanho;
};

export type PreviaAlimentacao = {
  necessaria: number;
  fornecida: number;
  proporcao: number;
};

export const opcoesSaude: Opcao[] = [
  { valor: "SAUDAVEL", rotulo: "Saudável" },
  { valor: "SUBNUTRIDO", rotulo: "Subnutrido" },
];

function arredondar(valor: number) {
  return Number(valor.toFixed(4));
}

export function calcularPreviaAlimentacao(
  quantidade: number,
  consumoPorAnimal: number,
  estoqueRacao: number,
): PreviaAlimentacao {
  const necessaria = arredondar(quantidade * consumoPorAnimal);
  const fornecida = arredondar(Math.max(0, Math.min(estoqueRacao, necessaria)));
  const proporcao = necessaria > 0 ? arredondar(fornecida / necessaria) : 1;
  return { necessaria, fornecida, proporcao };
}

export function mensagemErroAlimentar(erro: ErroApi) {
  if (erro.status === 409) {
    return "Este rebanho já foi alimentado nesta temporada. Ele poderá comer de novo na próxima.";
  }
  return erro.mensagem;
}

export function paraRebanho(api: RebanhoApi): Rebanho {
  return {
    id: api.id,
    fazendaId: api.fazenda_id,
    especieId: api.especie_id,
    quantidade: Number(api.quantidade),
    saude: api.saude,
    ultimaAlimentacao: api.ultima_alimentacao_em,
  };
}

export function paraRebanhoPayload(valores: Valores): RebanhoPayload {
  return {
    fazenda_id: String(valores.fazenda_id),
    especie_id: String(valores.especie_id),
    quantidade: Number(valores.quantidade),
  };
}

export function validarRebanho(valores: Valores): ErrosFormulario {
  const texto = String(valores.quantidade ?? "").trim();
  if (texto !== "" && !Number.isInteger(Number(texto))) {
    return { quantidade: "A quantidade deve ser um número inteiro" };
  }
  return {};
}

export function camposRebanho(fazendas: Opcao[], especies: Opcao[]): Campo[] {
  return [
    { nome: "fazenda_id", rotulo: "Fazenda", tipo: "select", obrigatorio: true, opcoes: fazendas },
    { nome: "especie_id", rotulo: "Espécie", tipo: "select", obrigatorio: true, opcoes: especies },
    { nome: "quantidade", rotulo: "Quantidade de animais", tipo: "numero", obrigatorio: true, min: 1 },
  ];
}
