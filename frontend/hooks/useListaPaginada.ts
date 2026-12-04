import { useEffect, useState } from "react";
import { useDebounce } from "./useDebounce";
import { traduzirErro } from "@/lib/api/erros";
import type { Pagina, ParametrosLista } from "@/data/paginacao";

type Filtros = Record<string, string>;

function semVazios(filtros: Filtros) {
  const resultado: Filtros = {};
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor.trim() !== "") resultado[nome] = valor.trim();
  }
  return resultado;
}

export function useListaPaginada<T>(
  buscar: (params: ParametrosLista) => Promise<Pagina<T>>,
  limiteInicial = 10,
) {
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(limiteInicial);
  const [busca, setBusca] = useState("");
  const [filtros, setFiltros] = useState<Filtros>({});
  const [itens, setItens] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const filtrosAtrasados = useDebounce(filtros, 400);

  useEffect(() => {
    let ativo = true;
    buscar({
      page: pagina,
      limit: limite,
      search: busca.trim() || undefined,
      ...semVazios(filtrosAtrasados),
    })
      .then((resultado) => {
        if (!ativo) return;
        setItens(resultado.itens);
        setTotal(resultado.total);
        setTotalPaginas(resultado.totalPaginas);
        setErro(null);
      })
      .catch((e) => {
        if (ativo) setErro(traduzirErro(e).mensagem);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [buscar, pagina, limite, busca, filtrosAtrasados, versao]);

  function mudarPagina(novaPagina: number) {
    setCarregando(true);
    setPagina(novaPagina);
  }

  function mudarLimite(novoLimite: number) {
    setCarregando(true);
    setLimite(novoLimite);
    setPagina(1);
  }

  function mudarBusca(texto: string) {
    setCarregando(true);
    setBusca(texto);
    setPagina(1);
  }

  function mudarFiltro(nome: string, valor: string) {
    setCarregando(true);
    setFiltros((atuais) => ({ ...atuais, [nome]: valor }));
    setPagina(1);
  }

  function limparFiltros() {
    setCarregando(true);
    setFiltros({});
    setBusca("");
    setPagina(1);
  }

  function recarregar() {
    setCarregando(true);
    setVersao((atual) => atual + 1);
  }

  return {
    itens,
    total,
    totalPaginas,
    pagina,
    limite,
    busca,
    filtros,
    carregando,
    erro,
    mudarPagina,
    mudarLimite,
    mudarBusca,
    mudarFiltro,
    limparFiltros,
    recarregar,
  };
}
