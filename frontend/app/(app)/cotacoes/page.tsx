"use client";

import { useMemo } from "react";
import { ConsultaCotacaoAtual } from "@/components/mercado/ConsultaCotacaoAtual";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasCotacoes, filtrosCotacoes } from "@/components/mercado/colunasCotacoes";
import { cotacoesService } from "@/services/cotacoes/cotacoes.service";
import { useCotacaoAtual } from "@/hooks/useCotacaoAtual";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useFazendasMercado, useNomesTurmas, useProdutos } from "@/hooks/useOpcoesMercado";

export default function CotacoesPage() {
  const lista = useListaPaginada(cotacoesService.listar);
  const produtos = useProdutos();
  const fazendas = useFazendasMercado();
  const turmas = useNomesTurmas();
  const atual = useCotacaoAtual(lista.recarregar);

  const colunas = useMemo(
    () => colunasCotacoes(produtos.nomes, produtos.precosBase, turmas.nomes),
    [produtos.nomes, produtos.precosBase, turmas.nomes],
  );
  const filtros = useMemo(
    () => filtrosCotacoes(produtos.opcoes, turmas.opcoes),
    [produtos.opcoes, turmas.opcoes],
  );

  return (
    <>
      <PageHeader
        titulo="Cotações"
        descricao="Preço de cada produto por turma e temporada"
      />

      {fazendas.opcoes.length > 0 && (
        <ConsultaCotacaoAtual
          produtos={produtos.opcoesAtivos}
          fazendas={fazendas.opcoes}
          precosBase={produtos.precosBase}
          consultando={atual.consultando}
          erro={atual.erro}
          resultado={atual.resultado}
          onConsultar={atual.consultar}
        />
      )}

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
