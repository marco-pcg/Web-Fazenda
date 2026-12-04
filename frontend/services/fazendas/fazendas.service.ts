import { api } from "@/lib/api/client";
import {
  normalizarPagina,
  type ParametrosLista,
  type RespostaLista,
} from "@/data/paginacao";
import { paraFazenda, type FazendaApi } from "@/data/fazendas/fazenda";
async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<FazendaApi>>("/fazendas", {
    params,
  });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraFazenda) };
}
async function obter(id: string) {
  return paraFazenda((await api.get<FazendaApi>(`/fazendas/${id}`)).data);
}
async function criar(
  dados: ReturnType<
    typeof import("@/data/fazendas/fazenda").paraFazendaPayload
  >,
) {
  const r = await api.post<FazendaApi>("/fazendas", dados);
  return { status: r.status, dados: paraFazenda(r.data) };
}
async function editar(
  id: string,
  dados: Partial<
    ReturnType<typeof import("@/data/fazendas/fazenda").paraFazendaPayload>
  >,
) {
  const r = await api.patch<FazendaApi>(`/fazendas/${id}`, dados);
  return { status: r.status, dados: paraFazenda(r.data) };
}
async function excluir(id: string) {
  const r = await api.delete(`/fazendas/${id}`);
  return { status: r.status };
}
export const fazendasService = { listar, obter, criar, editar, excluir };
