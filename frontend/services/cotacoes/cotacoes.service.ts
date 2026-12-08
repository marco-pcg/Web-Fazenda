import { api } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import { paraCotacao, type CotacaoApi } from "@/data/cotacoes/cotacao";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<CotacaoApi>>("/cotacoes", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraCotacao) };
}

async function atual(produtoId: string, fazendaId: string) {
  const resposta = await api.get<CotacaoApi>("/cotacoes/atual", {
    params: { produto_id: produtoId, fazenda_id: fazendaId },
  });
  return paraCotacao(resposta.data);
}

export const cotacoesService = { listar, atual };
