import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraEstacao,
  type Estacao,
  type EstacaoApi,
  type EstacaoPayload,
} from "@/data/estacoes/estacao";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<EstacaoApi>>("/estacoes", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraEstacao) };
}

async function criar(dados: EstacaoPayload): Promise<RespostaApi<Estacao>> {
  const resposta = await api.post<EstacaoApi>("/estacoes", dados);
  return { status: resposta.status, dados: paraEstacao(resposta.data) };
}

export const estacoesService = { listar, criar };
