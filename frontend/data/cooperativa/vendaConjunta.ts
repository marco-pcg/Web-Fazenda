import type { Campo, Opcao, Valores } from "@/data/formulario";
import { paraOrdem, type Ordem, type OrdemApi } from "@/data/ordens/ordem";

type StatusVendaConjunta =
  | "ABERTA"
  | "AGUARDANDO_DISTRIBUICAO"
  | "DISTRIBUIDA"
  | "CANCELADA";

export type VendaConjuntaApi = {
  id: string;
  produto_id: string;
  turma_id: string;
  criador_usuario_id: string;
  temporada: number | string;
  status: StatusVendaConjunta;
  valor_bruto: number | string | null;
  taxa?: number | string | null;
  valor_liquido?: number | string | null;
  created_at?: string;
};

export type VendaConjuntaDetalheApi = VendaConjuntaApi & {
  contribuicoes: OrdemApi[];
  quantidade: number | string;
  compravel: boolean;
};

export type VendaConjunta = {
  id: string;
  produtoId: string;
  turmaId: string;
  criadorId: string;
  temporada: number;
  status: StatusVendaConjunta;
  valorBruto: number | null;
  taxa: number | null;
  valorLiquido: number | null;
  criadoEm: string | null;
};

export type VendaConjuntaDetalhe = VendaConjunta & {
  contribuicoes: Ordem[];
  quantidade: number;
  compravel: boolean;
};

export type ContribuicaoPayload = {
  fazenda_id: string;
  quantidade: number;
};

function numeroOuNulo(valor: number | string | null | undefined) {
  return valor === null || valor === undefined ? null : Number(valor);
}

export function paraVendaConjunta(api: VendaConjuntaApi): VendaConjunta {
  return {
    id: api.id,
    produtoId: api.produto_id,
    turmaId: api.turma_id,
    criadorId: api.criador_usuario_id,
    temporada: Number(api.temporada),
    status: api.status,
    valorBruto: numeroOuNulo(api.valor_bruto),
    taxa: numeroOuNulo(api.taxa),
    valorLiquido: numeroOuNulo(api.valor_liquido),
    criadoEm: api.created_at ?? null,
  };
}

export function paraVendaConjuntaDetalhe(api: VendaConjuntaDetalheApi): VendaConjuntaDetalhe {
  return {
    ...paraVendaConjunta(api),
    contribuicoes: api.contribuicoes.map(paraOrdem),
    quantidade: Number(api.quantidade),
    compravel: api.compravel,
  };
}

export function paraContribuicaoPayload(valores: Valores): ContribuicaoPayload {
  return {
    fazenda_id: String(valores.fazenda_id),
    quantidade: Number(valores.quantidade),
  };
}

export function camposContribuicao(fazendas: Opcao[]): Campo[] {
  return [
    { nome: "fazenda_id", rotulo: "Fazenda", tipo: "select", obrigatorio: true, opcoes: fazendas },
    { nome: "quantidade", rotulo: "Quantidade", tipo: "numero", obrigatorio: true, min: 0.0001 },
  ];
}

export const opcoesStatusVendaConjunta: Opcao[] = [
  { valor: "ABERTA", rotulo: "Aberta" },
  { valor: "AGUARDANDO_DISTRIBUICAO", rotulo: "Aguardando distribuição" },
  { valor: "DISTRIBUIDA", rotulo: "Distribuída" },
  { valor: "CANCELADA", rotulo: "Cancelada" },
];
