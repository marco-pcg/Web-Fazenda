import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraPermissao,
  type Permissao,
  type PermissaoApi,
  type PermissaoPayload,
} from "@/data/permissoes/permissao";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<PermissaoApi>>("/permissoes", {
    params: {
      modulo: params.modulo || undefined,
      acao: params.acao || undefined,
    },
  });

  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  let itens = pagina.itens.map(paraPermissao);

  if (params.search) {
    const termo = params.search.toLowerCase();
    itens = itens.filter(
      (item) =>
        item.nome.toLowerCase().includes(termo) ||
        item.descricao.toLowerCase().includes(termo) ||
        item.modulo.toLowerCase().includes(termo) ||
        item.acao.toLowerCase().includes(termo),
    );
  }

  if (Array.isArray(resposta.data)) {
    const total = itens.length;
    const totalPaginas = Math.max(1, Math.ceil(total / params.limit));
    const inicio = (params.page - 1) * params.limit;
    return {
      itens: itens.slice(inicio, inicio + params.limit),
      pagina: params.page,
      limite: params.limit,
      total,
      totalPaginas,
    };
  }

  return { ...pagina, itens };
}

async function listarTodas() {
  const resposta = await api.get<RespostaLista<PermissaoApi>>("/permissoes");
  const pagina = normalizarPagina(resposta.data, 1, 500);
  return pagina.itens.map(paraPermissao);
}

async function buscarPorId(id: string) {
  const resposta = await api.get<PermissaoApi>(`/permissoes/${id}`);
  return paraPermissao(resposta.data);
}

async function criar(dados: PermissaoPayload): Promise<RespostaApi<Permissao>> {
  const resposta = await api.post<PermissaoApi>("/permissoes", dados);
  return { status: resposta.status, dados: paraPermissao(resposta.data) };
}

async function editar(
  id: string,
  dados: Partial<PermissaoPayload>,
): Promise<RespostaApi<Permissao>> {
  const resposta = await api.patch<PermissaoApi>(`/permissoes/${id}`, dados);
  return { status: resposta.status, dados: paraPermissao(resposta.data) };
}

async function excluir(id: string): Promise<{ status: number }> {
  const resposta = await api.delete(`/permissoes/${id}`);
  return { status: resposta.status };
}

export const permissoesService = {
  listar,
  listarTodas,
  buscarPorId,
  criar,
  editar,
  excluir,
};
