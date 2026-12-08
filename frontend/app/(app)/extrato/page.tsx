"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasTransacoes, filtrosExtrato } from "@/components/mercado/colunasTransacoes";
import { cooperativaService } from "@/services/cooperativa/cooperativa.service";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useFazendasMercado } from "@/hooks/useOpcoesMercado";

export default function ExtratoPage() {
  const lista = useListaPaginada(cooperativaService.extrato);
  const fazendas = useFazendasMercado();
  const colunas = useMemo(() => colunasTransacoes(fazendas.nomes), [fazendas.nomes]);

  return (
    <>
      <PageHeader
        titulo="Extrato da cooperativa"
        descricao="Compras conjuntas, repasses e taxas de 5% das vendas conjuntas"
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
            filtros={filtrosExtrato}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      />
    </>
  );
}
