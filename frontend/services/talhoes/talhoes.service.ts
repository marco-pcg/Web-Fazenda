import { api } from "@/lib/api/client";
import {
  normalizarPagina,
  type ParametrosLista,
  type RespostaLista,
} from "@/data/paginacao";
import { paraTalhao, type TalhaoApi } from "@/data/talhoes/talhao";
async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<TalhaoApi>>("/talhoes", {
    params,
  });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraTalhao) };
}
async function obter(id: string) {
  return paraTalhao((await api.get<TalhaoApi>(`/talhoes/${id}`)).data);
}
async function criar(
  dados: ReturnType<typeof import("@/data/talhoes/talhao").paraTalhaoPayload>,
) {
  const r = await api.post<TalhaoApi>("/talhoes", dados);
  return { status: r.status, dados: paraTalhao(r.data) };
}
async function editar(
  id: string,
  dados: Partial<
    ReturnType<typeof import("@/data/talhoes/talhao").paraTalhaoPayload>
  >,
) {
  const r = await api.patch<TalhaoApi>(`/talhoes/${id}`, dados);
  return { status: r.status, dados: paraTalhao(r.data) };
}
async function excluir(id: string) {
  const r = await api.delete(`/talhoes/${id}`);
  return { status: r.status };
}
export const talhoesService = { listar, obter, criar, editar, excluir };
