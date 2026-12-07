import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraOrdem,
  type CompraPayload,
  type Ordem,
  type OrdemApi,
  type VendaPayload,
} from "@/data/ordens/ordem";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<OrdemApi>>("/ordens", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraOrdem) };
}

async function obter(id: string) {
  const resposta = await api.get<OrdemApi>(`/ordens/${id}`);
  return paraOrdem(resposta.data);
}

async function vender(dados: VendaPayload): Promise<RespostaApi<Ordem>> {
  const resposta = await api.post<OrdemApi>("/ordens/venda", dados);
  return { status: resposta.status, dados: paraOrdem(resposta.data) };
}

async function comprar(dados: CompraPayload): Promise<RespostaApi<Ordem>> {
  const resposta = await api.post<OrdemApi>("/ordens/compra", dados);
  return { status: resposta.status, dados: paraOrdem(resposta.data) };
}

async function cancelar(id: string): Promise<RespostaApi<Ordem>> {
  const resposta = await api.patch<OrdemApi>(`/ordens/${id}/cancelar`);
  return { status: resposta.status, dados: paraOrdem(resposta.data) };
}

export const ordensService = { listar, obter, vender, comprar, cancelar };
