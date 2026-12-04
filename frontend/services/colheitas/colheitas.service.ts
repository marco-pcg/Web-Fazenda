import { api } from "@/lib/api/client";
import {
  normalizarPagina,
  type ParametrosLista,
  type RespostaLista,
} from "@/data/paginacao";
import { paraColheita, type ColheitaApi } from "@/data/colheitas/colheita";
async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<ColheitaApi>>("/colheitas", {
    params,
  });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraColheita) };
}
async function obter(id: string) {
  return paraColheita((await api.get<ColheitaApi>(`/colheitas/${id}`)).data);
}
export const colheitasService = { listar, obter };
