import { api } from "@/lib/api/client";
import {
  normalizarPagina,
  type ParametrosLista,
  type RespostaLista,
} from "@/data/paginacao";
import { paraCultura, type CulturaApi } from "@/data/culturas/cultura";
async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<CulturaApi>>("/culturas", {
    params,
  });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraCultura) };
}
async function obter(id: string) {
  return paraCultura((await api.get<CulturaApi>(`/culturas/${id}`)).data);
}
async function criar(
  dados: ReturnType<
    typeof import("@/data/culturas/cultura").paraCulturaPayload
  >,
) {
  const r = await api.post<CulturaApi>("/culturas", dados);
  return { status: r.status, dados: paraCultura(r.data) };
}
async function editar(
  id: string,
  dados: Partial<
    ReturnType<typeof import("@/data/culturas/cultura").paraCulturaPayload>
  >,
) {
  const r = await api.patch<CulturaApi>(`/culturas/${id}`, dados);
  return { status: r.status, dados: paraCultura(r.data) };
}
async function excluir(id: string) {
  const r = await api.delete(`/culturas/${id}`);
  return { status: r.status };
}
export const culturasService = { listar, obter, criar, editar, excluir };
