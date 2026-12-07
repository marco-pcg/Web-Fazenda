"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasTransacoes, filtrosTransacoes } from "@/components/mercado/colunasTransacoes";
import { transacoesService } from "@/services/transacoes/transacoes.service";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useFazendasMercado } from "@/hooks/useOpcoesMercado";

export default function TransacoesPage() {
  const lista = useListaPaginada(transacoesService.listar);
  const fazendas = useFazendasMercado();
  const colunas = useMemo(() => colunasTransacoes(fazendas.nomes), [fazendas.nomes]);

  return (
    <>
      <PageHeader
        titulo="Transações"
        descricao="Compras, repasses e taxas registrados no mercado"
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
            filtros={filtrosTransacoes}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      />
    </>
  );
}
