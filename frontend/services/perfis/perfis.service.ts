import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraPerfil,
  paraPerfilDetalhe,
  type Perfil,
  type PerfilApi,
  type PerfilDetalhe,
  type PerfilPayload,
} from "@/data/perfis/perfil";

type RespostaPerfisApi =
  | RespostaLista<PerfilApi>
  | {
      dados: PerfilApi[];
      meta: { total: number; page: number; limit: number; lastPage: number };
    };

function adaptarResposta(resposta: RespostaPerfisApi): RespostaLista<PerfilApi> {
  if (!Array.isArray(resposta) && "dados" in resposta && "meta" in resposta) {
    return {
      data: resposta.dados,
      meta: {
        page: resposta.meta.page,
        limit: resposta.meta.limit,
        total: resposta.meta.total,
        totalPages: resposta.meta.lastPage,
      },
    };
  }
  return resposta;
}

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaPerfisApi>("/perfis", { params });
  const pagina = normalizarPagina(adaptarResposta(resposta.data), params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraPerfil) };
}

async function listarTodos() {
  const pagina = await listar({ page: 1, limit: 100 });
  return pagina.itens;
}

async function buscarPorId(id: string): Promise<PerfilDetalhe> {
  const resposta = await api.get<PerfilApi>(`/perfis/${id}`);
  return paraPerfilDetalhe(resposta.data);
}

async function criar(dados: PerfilPayload): Promise<RespostaApi<Perfil>> {
  const resposta = await api.post<PerfilApi>("/perfis", dados);
  return { status: resposta.status, dados: paraPerfil(resposta.data) };
}

async function editar(
  id: string,
  dados: Partial<PerfilPayload>,
): Promise<RespostaApi<Perfil>> {
  const resposta = await api.patch<PerfilApi>(`/perfis/${id}`, dados);
  return { status: resposta.status, dados: paraPerfil(resposta.data) };
}

async function vincularPermissoes(
  id: string,
  permissoesIds: string[],
): Promise<{ status: number }> {
  const resposta = await api.patch(`/perfis/${id}/permissoes`, {
    permissoes_ids: permissoesIds,
  });
  return { status: resposta.status };
}

async function excluir(id: string): Promise<{ status: number }> {
  const resposta = await api.delete(`/perfis/${id}`);
  return { status: resposta.status };
}

export const perfisService = {
  listar,
  listarTodos,
  buscarPorId,
  criar,
  editar,
  vincularPermissoes,
  excluir,
};
