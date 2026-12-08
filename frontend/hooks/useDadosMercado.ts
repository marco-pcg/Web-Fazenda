import { useCallback } from "react";
import { useAuth } from "./useAuth";
import { useCarregamento } from "./useCarregamento";
import { listarTodas } from "@/services/listarTodas";
import { cotacoesService } from "@/services/cotacoes/cotacoes.service";
import { estoqueService } from "@/services/estoque/estoque.service";
import type { Cotacao } from "@/data/cotacoes/cotacao";
import type { ItemEstoque } from "@/data/estoque/estoque";
import type { Fazenda } from "@/data/fazendas/fazenda";

type DadosMercado = {
  cotacoes: Cotacao[];
  estoque: ItemEstoque[] | null;
};

const dadosIniciais: DadosMercado = { cotacoes: [], estoque: null };

export function useDadosMercado(fazenda: Fazenda | null, ativo: boolean) {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil;

  const buscar = useCallback(async (): Promise<DadosMercado> => {
    const cotacoes = fazenda?.turma_id
      ? listarTodas(cotacoesService.listar, {
          turma_id: fazenda.turma_id,
          temporada: fazenda.temporada_atual,
        })
      : cotacoesService.listar({ page: 1, limit: 50 }).then((pagina) => pagina.itens);
    const estoque =
      fazenda && perfil !== "comprador"
        ? listarTodas(estoqueService.listar, { fazenda_id: fazenda.id })
        : Promise.resolve(null);
    return { cotacoes: await cotacoes, estoque: await estoque };
  }, [fazenda, perfil]);

  const { dados, erro, recarregar } = useCarregamento(buscar, dadosIniciais, ativo);
  return { ...dados, carregando: dados === dadosIniciais && !erro, erro, recarregar };
}
