"use client";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import {
  colunasColheitas,
  filtrosColheitas,
} from "@/components/colheitas/colunasColheitas";
import { colheitasService } from "@/services/colheitas/colheitas.service";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useAuth } from "@/hooks/useAuth";
export default function PaginaColheitas() {
  const { pode } = useAuth();
  const router = useRouter();
  const l = useListaPaginada(colheitasService.listar);
  return (
    <>
      <PageHeader titulo="Colheitas" />
      <DataTable
        colunas={colunasColheitas}
        itens={l.itens}
        carregando={l.carregando}
        erro={l.erro}
        onTentarNovamente={l.recarregar}
        total={l.total}
        pagina={l.pagina}
        limite={l.limite}
        totalPaginas={l.totalPaginas}
        onMudarPagina={l.mudarPagina}
        onMudarLimite={l.mudarLimite}
        busca={l.busca}
        onBuscar={l.mudarBusca}
        filtros={
          <FilterBar
            filtros={filtrosColheitas}
            valores={l.filtros}
            onMudar={l.mudarFiltro}
            onLimpar={l.limparFiltros}
          />
        }
        onVer={
          pode("colheitas:visualizar")
            ? (c) => router.push(`/colheitas/${c.id}`)
            : undefined
        }
      />
    </>
  );
}
