import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraProduto,
  type Produto,
  type ProdutoApi,
  type ProdutoPayload,
} from "@/data/produtos/produto";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<ProdutoApi>>("/produtos", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraProduto) };
}

async function criar(dados: ProdutoPayload): Promise<RespostaApi<Produto>> {
  const resposta = await api.post<ProdutoApi>("/produtos", dados);
  return { status: resposta.status, dados: paraProduto(resposta.data) };
}

async function editar(id: string, dados: ProdutoPayload): Promise<RespostaApi<Produto>> {
  const resposta = await api.patch<ProdutoApi>(`/produtos/${id}`, dados);
  return { status: resposta.status, dados: paraProduto(resposta.data) };
}

export const produtosService = { listar, criar, editar };
