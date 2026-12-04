import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraEspecie,
  type Especie,
  type EspecieApi,
  type EspeciePayload,
} from "@/data/especies/especie";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<EspecieApi>>("/especies", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraEspecie) };
}

async function criar(dados: EspeciePayload): Promise<RespostaApi<Especie>> {
  const resposta = await api.post<EspecieApi>("/especies", dados);
  return { status: resposta.status, dados: paraEspecie(resposta.data) };
}

async function editar(id: string, dados: EspeciePayload): Promise<RespostaApi<Especie>> {
  const resposta = await api.patch<EspecieApi>(`/especies/${id}`, dados);
  return { status: resposta.status, dados: paraEspecie(resposta.data) };
}

export const especiesService = { listar, criar, editar };
