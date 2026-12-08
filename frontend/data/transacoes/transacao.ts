import type { Opcao } from "@/data/formulario";

type TipoTransacao = "COMPRA_AVULSA" | "COMPRA_CONJUNTA" | "REPASSE" | "TAXA";

export type TransacaoApi = {
  id: string;
  tipo: TipoTransacao;
  ordem_id: string | null;
  venda_conjunta_id: string | null;
  comprador_usuario_id: string | null;
  beneficiario_usuario_id: string | null;
  fazenda_id: string | null;
  valor: number | string;
  created_at: string;
};

export type Transacao = {
  id: string;
  tipo: TipoTransacao;
  ordemId: string | null;
  vendaConjuntaId: string | null;
  compradorId: string | null;
  beneficiarioId: string | null;
  fazendaId: string | null;
  valor: number;
  criadoEm: string;
};

export function paraTransacao(api: TransacaoApi): Transacao {
  return {
    id: api.id,
    tipo: api.tipo,
    ordemId: api.ordem_id,
    vendaConjuntaId: api.venda_conjunta_id,
    compradorId: api.comprador_usuario_id,
    beneficiarioId: api.beneficiario_usuario_id,
    fazendaId: api.fazenda_id,
    valor: Number(api.valor),
    criadoEm: api.created_at,
  };
}

export const opcoesTipoTransacao: Opcao[] = [
  { valor: "COMPRA_AVULSA", rotulo: "Compra avulsa" },
  { valor: "COMPRA_CONJUNTA", rotulo: "Compra conjunta" },
  { valor: "REPASSE", rotulo: "Repasse" },
  { valor: "TAXA", rotulo: "Taxa" },
];
