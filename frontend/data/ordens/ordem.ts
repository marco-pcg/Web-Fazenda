import type { Campo, ErrosFormulario, Opcao, Valores } from "@/data/formulario";
import { saldoDoProduto, type ItemEstoque } from "@/data/estoque/estoque";
import { casasDecimais, formatarQuantidade } from "@/data/moeda";

type TipoOrdem = "VENDA" | "COMPRA";
type ModalidadeOrdem = "AVULSA" | "CONJUNTA";
type StatusOrdem = "ABERTA" | "EXECUTADA" | "CANCELADA";

export type OrdemApi = {
  id: string;
  tipo: TipoOrdem;
  modalidade: ModalidadeOrdem;
  status: StatusOrdem;
  produto_id: string;
  usuario_id: string;
  fazenda_id: string | null;
  venda_conjunta_id: string | null;
  ordem_origem_id?: string | null;
  temporada: number | string | null;
  quantidade: number | string;
  preco_unitario?: number | string | null;
  valor_total?: number | string | null;
  created_at?: string;
};

export type Ordem = {
  id: string;
  tipo: TipoOrdem;
  modalidade: ModalidadeOrdem;
  status: StatusOrdem;
  produtoId: string;
  usuarioId: string;
  fazendaId: string | null;
  vendaConjuntaId: string | null;
  ordemOrigemId: string | null;
  temporada: number | null;
  quantidade: number;
  precoUnitario: number | null;
  valorTotal: number | null;
  criadoEm: string | null;
};

export type VendaPayload = {
  fazenda_id: string;
  produto_id: string;
  quantidade: number;
};

export type CompraPayload = {
  origem: "ORDEM" | "VENDA_CONJUNTA";
  origem_id: string;
};

function numeroOuNulo(valor: number | string | null | undefined) {
  return valor === null || valor === undefined ? null : Number(valor);
}

export function paraOrdem(api: OrdemApi): Ordem {
  return {
    id: api.id,
    tipo: api.tipo,
    modalidade: api.modalidade,
    status: api.status,
    produtoId: api.produto_id,
    usuarioId: api.usuario_id,
    fazendaId: api.fazenda_id,
    vendaConjuntaId: api.venda_conjunta_id,
    ordemOrigemId: api.ordem_origem_id ?? null,
    temporada: numeroOuNulo(api.temporada),
    quantidade: Number(api.quantidade),
    precoUnitario: numeroOuNulo(api.preco_unitario),
    valorTotal: numeroOuNulo(api.valor_total),
    criadoEm: api.created_at ?? null,
  };
}

export function paraVendaPayload(valores: Valores): VendaPayload {
  return {
    fazenda_id: String(valores.fazenda_id),
    produto_id: String(valores.produto_id),
    quantidade: Number(valores.quantidade),
  };
}

export function podeCancelarOrdem(ordem: Ordem, usuarioId: string, perfil: string) {
  return (
    ordem.tipo === "VENDA" &&
    ordem.modalidade === "AVULSA" &&
    ordem.status === "ABERTA" &&
    (perfil === "admin" || ordem.usuarioId === usuarioId)
  );
}

export function podeComprarOrdem(ordem: Ordem, perfil: string) {
  return (
    perfil === "comprador" &&
    ordem.tipo === "VENDA" &&
    ordem.modalidade === "AVULSA" &&
    ordem.status === "ABERTA"
  );
}

export const opcoesTipoOrdem: Opcao[] = [
  { valor: "VENDA", rotulo: "Venda" },
  { valor: "COMPRA", rotulo: "Compra" },
];

export const opcoesStatusOrdem: Opcao[] = [
  { valor: "ABERTA", rotulo: "Aberta" },
  { valor: "EXECUTADA", rotulo: "Executada" },
  { valor: "CANCELADA", rotulo: "Cancelada" },
];

export const opcoesModalidadeOrdem: Opcao[] = [
  { valor: "AVULSA", rotulo: "Avulsa" },
  { valor: "CONJUNTA", rotulo: "Conjunta" },
];

const campoQuantidade: Campo = {
  nome: "quantidade",
  rotulo: "Quantidade",
  tipo: "numero",
  obrigatorio: true,
  min: 0.0001,
};

export const camposQuantidade: Campo[] = [campoQuantidade];

export function camposVenda(produtos: Opcao[], fazendas: Opcao[]): Campo[] {
  return [
    { nome: "fazenda_id", rotulo: "Fazenda", tipo: "select", obrigatorio: true, opcoes: fazendas },
    { nome: "produto_id", rotulo: "Produto", tipo: "select", obrigatorio: true, opcoes: produtos },
    campoQuantidade,
  ];
}

export function validarQuantidade(valores: Valores, saldo?: number): ErrosFormulario {
  const erros: ErrosFormulario = {};
  const texto = String(valores.quantidade ?? "");
  if (casasDecimais(texto) > 4) {
    erros.quantidade = "Quantidade aceita no máximo 4 casas decimais";
  } else if (saldo !== undefined && Number(texto) > saldo) {
    erros.quantidade = `Quantidade acima do saldo em estoque (${formatarQuantidade(saldo)})`;
  }
  return erros;
}

export function validarVenda(valores: Valores, estoque: ItemEstoque[]): ErrosFormulario {
  const fazendaId = String(valores.fazenda_id ?? "");
  const produtoId = String(valores.produto_id ?? "");
  const saldo = fazendaId && produtoId ? saldoDoProduto(estoque, fazendaId, produtoId) : undefined;
  return validarQuantidade(valores, saldo);
}
