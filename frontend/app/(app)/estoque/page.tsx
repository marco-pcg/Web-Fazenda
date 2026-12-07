"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasEstoque, filtrosEstoque } from "@/components/mercado/colunasEstoque";
import { estoqueService } from "@/services/estoque/estoque.service";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useFazendasMercado, useProdutos } from "@/hooks/useOpcoesMercado";

export default function EstoquePage() {
  const lista = useListaPaginada(estoqueService.listar);
  const produtos = useProdutos();
  const fazendas = useFazendasMercado();

  const colunas = useMemo(() => colunasEstoque(fazendas.nomes), [fazendas.nomes]);
  const filtros = useMemo(
    () => filtrosEstoque(produtos.opcoes, fazendas.opcoes),
    [produtos.opcoes, fazendas.opcoes],
  );

  return (
    <>
      <PageHeader
        titulo="Estoque"
        descricao="Produtos disponíveis em cada fazenda para venda"
      />

      <DataTable
        colunas={colunas}
        itens={lista.itens}
        carregando={lista.carregando}
        erro={lista.erro}
        onTentarNovamente={lista.recarregar}
        total={lista.total}
        pagina={lista.pagina}
        limite={lista.limite}
        totalPaginas={lista.totalPaginas}
        onMudarPagina={lista.mudarPagina}
        onMudarLimite={lista.mudarLimite}
        filtros={
          <FilterBar
            filtros={filtros}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      />
    </>
  );
}
