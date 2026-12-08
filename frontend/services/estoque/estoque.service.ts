import { api } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import { paraItemEstoque, type EstoqueApi } from "@/data/estoque/estoque";

type LinhaEstoque = {
  fazenda_id: string;
  racao: number | string;
};

async function obterRacao(fazendaId: string) {
  const resposta = await api.get<{ dados: LinhaEstoque[] }>("/estoque", {
    params: { fazenda_id: fazendaId, page: 1, limit: 1 },
  });
  return Number(resposta.data.dados[0]?.racao ?? 0);
}

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<EstoqueApi>>("/estoque", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraItemEstoque) };
}

export const estoqueService = { obterRacao, listar };
