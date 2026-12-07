import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraTemporada,
  type AvancoTemporada,
  type Temporada,
  type TemporadaApi,
  type TemporadaPayload,
} from "@/data/temporadas/temporada";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<TemporadaApi>>("/temporadas", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraTemporada) };
}

async function criar(dados: TemporadaPayload): Promise<RespostaApi<Temporada>> {
  const resposta = await api.post<TemporadaApi>("/temporadas", dados);
  return { status: resposta.status, dados: paraTemporada(resposta.data) };
}

async function avancar(id: string): Promise<RespostaApi<AvancoTemporada>> {
  const resposta = await api.post<AvancoTemporada>(`/temporadas/${id}/avancar`);
  return { status: resposta.status, dados: resposta.data };
}

export const temporadasService = { listar, criar, avancar };
