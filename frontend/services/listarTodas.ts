import type { Pagina, ParametrosLista } from "@/data/paginacao";
export async function listarTodas<T>(
  listar: (p: ParametrosLista) => Promise<Pagina<T>>,
  filtros: Record<string, string | number> = {},
) {
  const primeira = await listar({ ...filtros, page: 1, limit: 50 });
  const itens = [...primeira.itens];
  for (let page = 2; page <= primeira.totalPaginas; page++)
    itens.push(...(await listar({ ...filtros, page, limit: 50 })).itens);
  return itens;
}
