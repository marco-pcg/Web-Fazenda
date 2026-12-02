export type Pagina<T> = {
  itens: T[];
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
};

export type ParametrosLista = {
  page: number;
  limit: number;
  search?: string;
  [filtro: string]: string | number | undefined;
};

type RespostaComMeta<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

type RespostaComDados<T> = {
  dados: T[];
  total: number;
  page?: number;
  limit?: number;
};

export type RespostaLista<T> = RespostaComMeta<T> | RespostaComDados<T> | T[];

function calcularTotalPaginas(total: number, limite: number) {
  return Math.max(1, Math.ceil(total / limite));
}

export function normalizarPagina<T>(
  resposta: RespostaLista<T>,
  page: number,
  limit: number,
): Pagina<T> {
  if (Array.isArray(resposta)) {
    return {
      itens: resposta,
      pagina: page,
      limite: limit,
      total: resposta.length,
      totalPaginas: calcularTotalPaginas(resposta.length, limit),
    };
  }

  if ("meta" in resposta) {
    const { meta } = resposta;
    return {
      itens: resposta.data,
      pagina: Number(meta.page),
      limite: Number(meta.limit),
      total: Number(meta.total),
      totalPaginas: Math.max(1, Number(meta.totalPages)),
    };
  }

  const pagina = Number(resposta.page ?? page);
  const limite = Number(resposta.limit ?? limit);
  const total = Number(resposta.total);
  return {
    itens: resposta.dados,
    pagina,
    limite,
    total,
    totalPaginas: calcularTotalPaginas(total, limite),
  };
}
