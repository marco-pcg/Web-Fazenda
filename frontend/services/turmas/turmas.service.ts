import { api } from "@/lib/api/client";
import type { ParametrosLista } from "@/data/paginacao";
import { paraTurma, type TurmaApi } from "@/data/turmas/turma";

type RespostaTurmas = {
  dados: TurmaApi[];
  meta: { total: number; page: number; limit: number; lastPage: number };
};

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaTurmas>("/turmas", { params });
  const { dados, meta } = resposta.data;
  return {
    itens: dados.map(paraTurma),
    pagina: Number(meta.page),
    limite: Number(meta.limit),
    total: Number(meta.total),
    totalPaginas: Math.max(1, Number(meta.lastPage)),
  };
}

export const turmasService = { listar };
