"use client";

import { DataTable } from "@/components/shared/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasProducoes, filtrosProducoes } from "@/components/producoes/colunasProducoes";
import { useTelaProducoes } from "@/hooks/useTelaProducoes";

export default function ProducoesPage() {
  const tela = useTelaProducoes();
  const { lista } = tela;

  return (
    <>
      <PageHeader
        titulo="Produções"
        descricao="O que os rebanhos produziram ao fim de cada temporada"
      />

      {tela.erroOpcoes && <ErrorState mensagem={tela.erroOpcoes} />}

      <DataTable
        colunas={colunasProducoes(tela.nomesTemporadas)}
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
            filtros={filtrosProducoes(tela.opcoesFazendas, tela.opcoesTemporadas)}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      />
    </>
  );
}
