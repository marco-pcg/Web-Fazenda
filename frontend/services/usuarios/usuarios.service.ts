import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraUsuarioSistema,
  type UsuarioCreatePayload,
  type UsuarioSistema,
  type UsuarioSistemaApi,
  type UsuarioUpdatePayload,
} from "@/data/usuarios/usuario";

type RespostaUsuariosApi =
  | RespostaLista<UsuarioSistemaApi>
  | {
      dados: UsuarioSistemaApi[];
      meta: { total: number; page: number; limit: number; lastPage: number };
    };

function adaptarResposta(
  resposta: RespostaUsuariosApi,
): RespostaLista<UsuarioSistemaApi> {
  if (!Array.isArray(resposta) && "dados" in resposta && "meta" in resposta) {
    return {
      data: resposta.dados,
      meta: {
        page: resposta.meta.page,
        limit: resposta.meta.limit,
        total: resposta.meta.total,
        totalPages: Math.max(1, resposta.meta.lastPage || 1),
      },
    };
  }
  return resposta;
}

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaUsuariosApi>("/usuarios", { params });
  const pagina = normalizarPagina(
    adaptarResposta(resposta.data),
    params.page,
    params.limit,
  );
  return { ...pagina, itens: pagina.itens.map(paraUsuarioSistema) };
}

async function buscarPorId(id: string): Promise<UsuarioSistema> {
  const resposta = await api.get<UsuarioSistemaApi>(`/usuarios/${id}`);
  return paraUsuarioSistema(resposta.data);
}

async function buscarPorEmail(email: string): Promise<UsuarioSistema> {
  const resposta = await api.get<UsuarioSistemaApi>(
    `/usuarios/email/${encodeURIComponent(email.trim())}`,
  );
  return paraUsuarioSistema(resposta.data);
}

async function criar(
  dados: UsuarioCreatePayload,
): Promise<RespostaApi<UsuarioSistema>> {
  const resposta = await api.post<UsuarioSistemaApi>("/usuarios", dados);
  return { status: resposta.status, dados: paraUsuarioSistema(resposta.data) };
}

async function editar(
  id: string,
  dados: UsuarioUpdatePayload,
): Promise<RespostaApi<UsuarioSistema>> {
  const resposta = await api.patch<UsuarioSistemaApi>(`/usuarios/${id}`, dados);
  return { status: resposta.status, dados: paraUsuarioSistema(resposta.data) };
}

async function excluir(id: string): Promise<{ status: number }> {
  const resposta = await api.delete(`/usuarios/${id}`);
  return { status: resposta.status };
}

export const usuariosService = {
  listar,
  buscarPorId,
  buscarPorEmail,
  criar,
  editar,
  excluir,
};
