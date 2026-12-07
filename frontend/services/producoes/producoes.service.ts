import { api } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import { paraProducao, type ProducaoApi } from "@/data/producoes/producao";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<ProducaoApi>>("/producoes", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraProducao) };
}

export const producoesService = { listar };
