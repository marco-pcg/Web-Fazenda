import type { Campo, ErrosFormulario, Opcao, Valores } from "@/data/formulario";

export type StatusTemporada = "PLANEJADA" | "PROCESSANDO" | "ATIVA" | "ENCERRADA";

export type TemporadaApi = {
  id: string;
  turma_id: string;
  estacao_id: string;
  numero: number | string;
  nome: string;
  status: StatusTemporada;
  data_inicio: string | null;
  data_fim: string | null;
};

export type Temporada = {
  id: string;
  turmaId: string;
  estacaoId: string;
  numero: number;
  nome: string;
  status: StatusTemporada;
  dataInicio: string | null;
  dataFim: string | null;
};

export type TemporadaPayload = {
  turma_id: string;
  estacao_id: string;
  nome: string;
  data_inicio?: string;
  data_fim?: string;
};

export type AvancoTemporada = {
  temporada_id: string;
  status: StatusTemporada;
  job_id: string;
};

export const etapasTemporada: { status: StatusTemporada; rotulo: string }[] = [
  { status: "PLANEJADA", rotulo: "Planejada" },
  { status: "PROCESSANDO", rotulo: "Processando" },
  { status: "ATIVA", rotulo: "Ativa" },
  { status: "ENCERRADA", rotulo: "Encerrada" },
];

export const opcoesStatusTemporada: Opcao[] = etapasTemporada.map((etapa) => ({
  valor: etapa.status,
  rotulo: etapa.rotulo,
}));

export function permiteAvanco(status: StatusTemporada) {
  return status === "PLANEJADA" || status === "ATIVA";
}

export function textoAvanco(temporada: Temporada) {
  if (temporada.status === "PLANEJADA") {
    return `A temporada "${temporada.nome}" será ativada. Isso só funciona se a turma não tiver outra temporada ativa.`;
  }
  return `A temporada "${temporada.nome}" será encerrada: os rebanhos são alimentados, a produção é gerada, os eventos climáticos ativos são encerrados e a próxima temporada é ativada.`;
}

export function paraTemporada(api: TemporadaApi): Temporada {
  return {
    id: api.id,
    turmaId: api.turma_id,
    estacaoId: api.estacao_id,
    numero: Number(api.numero),
    nome: api.nome,
    status: api.status,
    dataInicio: api.data_inicio,
    dataFim: api.data_fim,
  };
}

export function opcoesTemporada(temporadas: Temporada[]): Opcao[] {
  return temporadas.map((temporada) => ({
    valor: temporada.id,
    rotulo: `${temporada.numero} - ${temporada.nome}`,
  }));
}

function textoOuNada(valor: Valores[string]) {
  const texto = String(valor ?? "").trim();
  return texto === "" ? undefined : texto;
}

export function paraTemporadaPayload(valores: Valores): TemporadaPayload {
  return {
    turma_id: String(valores.turma_id),
    estacao_id: String(valores.estacao_id),
    nome: String(valores.nome).trim(),
    data_inicio: textoOuNada(valores.data_inicio),
    data_fim: textoOuNada(valores.data_fim),
  };
}

export function validarTemporada(valores: Valores): ErrosFormulario {
  const inicio = textoOuNada(valores.data_inicio);
  const fim = textoOuNada(valores.data_fim);
  if (inicio && fim && fim < inicio) {
    return { data_fim: "A data de fim não pode ser anterior à data de início" };
  }
  return {};
}

export function camposTemporada(turmas: Opcao[], estacoes: Opcao[]): Campo[] {
  return [
    { nome: "turma_id", rotulo: "Turma", tipo: "select", obrigatorio: true, opcoes: turmas },
    {
      nome: "estacao_id",
      rotulo: "Estação",
      tipo: "select",
      obrigatorio: true,
      opcoes: estacoes,
    },
    { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true, min: 2, max: 80 },
    { nome: "data_inicio", rotulo: "Data de início", tipo: "data" },
    { nome: "data_fim", rotulo: "Data de fim", tipo: "data" },
  ];
}

export function formatarData(data: string | null) {
  if (!data) return "-";
  return new Date(data).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}
