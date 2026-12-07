import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraTurma,
  paraTurmaDetalhe,
  type Turma,
  type TurmaApi,
  type TurmaDetalhe,
  type TurmaPayload,
} from "@/data/turmas/turma";

type RespostaTurmasApi =
  | RespostaLista<TurmaApi>
  | {
      dados: TurmaApi[];
      meta: { total: number; page: number; limit: number; lastPage: number };
    };

function adaptarResposta(resposta: RespostaTurmasApi): RespostaLista<TurmaApi> {
  if (!Array.isArray(resposta) && "dados" in resposta && "meta" in resposta) {
    return {
      data: resposta.dados,
      meta: {
        page: resposta.meta.page,
        limit: resposta.meta.limit,
        total: resposta.meta.total,
        totalPages: Math.max(1, resposta.meta.lastPage || 1),
      },
    };
  }
  return resposta;
}

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaTurmasApi>("/turmas", { params });
  const pagina = normalizarPagina(
    adaptarResposta(resposta.data),
    params.page,
    params.limit,
  );
  return { ...pagina, itens: pagina.itens.map(paraTurma) };
}

async function buscarPorId(id: string): Promise<TurmaDetalhe> {
  const resposta = await api.get<TurmaApi>(`/turmas/${id}`);
  return paraTurmaDetalhe(resposta.data);
}

async function criar(dados: TurmaPayload): Promise<RespostaApi<Turma>> {
  const resposta = await api.post<TurmaApi>("/turmas", dados);
  return { status: resposta.status, dados: paraTurma(resposta.data) };
}

async function editar(
  id: string,
  dados: Partial<TurmaPayload>,
): Promise<RespostaApi<Turma>> {
  const resposta = await api.patch<TurmaApi>(`/turmas/${id}`, dados);
  return { status: resposta.status, dados: paraTurma(resposta.data) };
}

async function excluir(id: string): Promise<{ status: number }> {
  const resposta = await api.delete(`/turmas/${id}`);
  return { status: resposta.status };
}

async function matricularAluno(
  turmaId: string,
  alunoId: string,
): Promise<{ status: number }> {
  const resposta = await api.post(`/turmas/${turmaId}/alunos`, {
    aluno_id: alunoId,
  });
  return { status: resposta.status };
}

export const turmasService = {
  listar,
  buscarPorId,
  criar,
  editar,
  excluir,
  matricularAluno,
};
