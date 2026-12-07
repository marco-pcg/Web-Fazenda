import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraRebanho,
  type Rebanho,
  type RebanhoApi,
  type RebanhoPayload,
  type ResultadoAlimentacao,
} from "@/data/rebanhos/rebanho";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<RebanhoApi>>("/rebanhos", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraRebanho) };
}

async function criar(dados: RebanhoPayload): Promise<RespostaApi<Rebanho>> {
  const resposta = await api.post<RebanhoApi>("/rebanhos", dados);
  return { status: resposta.status, dados: paraRebanho(resposta.data) };
}

async function alimentar(id: string): Promise<RespostaApi<ResultadoAlimentacao>> {
  const resposta = await api.post<ResultadoAlimentacao>(`/rebanhos/${id}/alimentar`);
  return { status: resposta.status, dados: resposta.data };
}

export const rebanhosService = { listar, criar, alimentar };
