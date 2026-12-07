import type { MapaStatus } from "@/components/shared/StatusBadge";

export const statusOrdem: MapaStatus = {
  ABERTA: { texto: "Aberta", variante: "default" },
  EXECUTADA: { texto: "Executada", variante: "secondary" },
  CANCELADA: { texto: "Cancelada", variante: "destructive" },
};

export const statusVendaConjunta: MapaStatus = {
  ABERTA: { texto: "Aberta", variante: "default" },
  AGUARDANDO_DISTRIBUICAO: { texto: "Aguardando distribuição", variante: "outline" },
  DISTRIBUIDA: { texto: "Distribuída", variante: "secondary" },
  CANCELADA: { texto: "Cancelada", variante: "destructive" },
};

export const statusAtivoProduto: MapaStatus = {
  true: { texto: "Ativo", variante: "default" },
  false: { texto: "Inativo", variante: "secondary" },
};

export const tipoOrdem: MapaStatus = {
  VENDA: { texto: "Venda", variante: "outline" },
  COMPRA: { texto: "Compra", variante: "outline" },
};

export const tipoTransacao: MapaStatus = {
  COMPRA_AVULSA: { texto: "Compra avulsa", variante: "outline" },
  COMPRA_CONJUNTA: { texto: "Compra conjunta", variante: "outline" },
  REPASSE: { texto: "Repasse", variante: "default" },
  TAXA: { texto: "Taxa", variante: "secondary" },
};
