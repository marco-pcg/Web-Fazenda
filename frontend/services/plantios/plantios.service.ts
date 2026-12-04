import { api } from "@/lib/api/client";
import {
  normalizarPagina,
  type ParametrosLista,
  type RespostaLista,
} from "@/data/paginacao";
import { paraPlantio, type PlantioApi } from "@/data/plantios/plantio";
async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<PlantioApi>>("/plantios", {
    params,
  });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraPlantio) };
}
async function obter(id: string) {
  return paraPlantio((await api.get<PlantioApi>(`/plantios/${id}`)).data);
}
async function criar(dados: import("@/data/plantios/plantio").PlantioPayload) {
  const r = await api.post<PlantioApi>("/plantios", dados);
  return { status: r.status, dados: paraPlantio(r.data) };
}
async function colher(id: string) {
  const r = await api.post(`/plantios/${id}/colher`, {});
  return { status: r.status };
}
export const plantiosService = { listar, obter, criar, colher };
