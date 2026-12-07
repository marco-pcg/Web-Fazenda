import { api } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import { paraTransacao, type TransacaoApi } from "@/data/transacoes/transacao";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<TransacaoApi>>("/transacoes", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraTransacao) };
}

export const transacoesService = { listar };
