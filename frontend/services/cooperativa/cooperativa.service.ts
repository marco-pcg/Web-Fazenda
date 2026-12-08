import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import { paraOrdem, type Ordem, type OrdemApi, type VendaPayload } from "@/data/ordens/ordem";
import { paraTransacao, type TransacaoApi } from "@/data/transacoes/transacao";
import {
  paraVendaConjunta,
  paraVendaConjuntaDetalhe,
  type ContribuicaoPayload,
  type VendaConjunta,
  type VendaConjuntaApi,
  type VendaConjuntaDetalheApi,
} from "@/data/cooperativa/vendaConjunta";

const base = "/cooperativa/vendas-conjuntas";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<VendaConjuntaApi>>(base, { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraVendaConjunta) };
}

async function obter(id: string) {
  const resposta = await api.get<VendaConjuntaDetalheApi>(`${base}/${id}`);
  return paraVendaConjuntaDetalhe(resposta.data);
}

async function criar(dados: VendaPayload): Promise<RespostaApi<VendaConjunta>> {
  const resposta = await api.post<VendaConjuntaApi>(base, dados);
  return { status: resposta.status, dados: paraVendaConjunta(resposta.data) };
}

async function contribuir(id: string, dados: ContribuicaoPayload): Promise<RespostaApi<Ordem>> {
  const resposta = await api.post<OrdemApi>(`${base}/${id}/contribuicoes`, dados);
  return { status: resposta.status, dados: paraOrdem(resposta.data) };
}

async function alterarContribuicao(
  id: string,
  ordemId: string,
  quantidade: number,
): Promise<RespostaApi<Ordem>> {
  const resposta = await api.patch<OrdemApi>(`${base}/${id}/contribuicoes/${ordemId}`, {
    quantidade,
  });
  return { status: resposta.status, dados: paraOrdem(resposta.data) };
}

async function retirarContribuicao(id: string, ordemId: string) {
  const resposta = await api.delete(`${base}/${id}/contribuicoes/${ordemId}`);
  return { status: resposta.status };
}

async function distribuir(id: string) {
  const resposta = await api.post(`${base}/${id}/distribuir`);
  return { status: resposta.status };
}

async function extrato(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<TransacaoApi>>("/cooperativa/extrato", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraTransacao) };
}

export const cooperativaService = {
  listar,
  obter,
  criar,
  contribuir,
  alterarContribuicao,
  retirarContribuicao,
  distribuir,
  extrato,
};
