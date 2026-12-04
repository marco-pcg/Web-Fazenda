"use client";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { ErrorState } from "@/components/shared/ErrorState";
import { OperacoesPlantio } from "./OperacoesPlantio";
import { colunasPlantios, filtrosPlantios } from "./colunasPlantios";
import type { useTelaPlantios } from "@/hooks/useTelaPlantios";
export function ListaPlantios({
  tela: t,
  podeCriar,
  podeColher,
  podeRecomendar,
}: {
  tela: ReturnType<typeof useTelaPlantios>;
  podeCriar: boolean;
  podeColher: boolean;
  podeRecomendar: boolean;
}) {
  const l = t.lista;
  const colunas = [...colunasPlantios];
  if (podeColher)
    colunas.push({
      chave: "colher",
      titulo: "Colher",
      render: (p) =>
        p.status !== "colhido" ? (
          <Button variant="outline" onClick={() => t.abrirColheita(p)}>
            Colher
          </Button>
        ) : null,
    });
  return (
    <>
      <PageHeader
        titulo="Plantios"
        acoes={
          podeCriar && (
            <Button
              onClick={() => {
                t.preparar.limparErro();
                t.escolher.abrir();
              }}
            >
              Novo plantio
            </Button>
          )
        }
      />
      {t.erroOpcoes && <ErrorState mensagem={t.erroOpcoes} />}
      <DataTable
        colunas={colunas}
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
            filtros={filtrosPlantios}
            valores={l.filtros}
            onMudar={l.mudarFiltro}
            onLimpar={l.limparFiltros}
          />
        }
      />
      <FormModal
        aberto={t.escolher.aberto}
        titulo="Escolher talhão livre"
        campos={[
          {
            nome: "talhao_id",
            rotulo: "Talhão",
            tipo: "select",
            obrigatorio: true,
            opcoes: t.talhoes.map((t) => ({
              valor: t.id,
              rotulo: `${t.codigo} — fazenda ${t.fazenda_id}`,
            })),
          },
        ]}
        enviando={t.preparar.enviando}
        erroApi={t.preparar.erro}
        textoSalvar="Continuar"
        onSalvar={(v) => t.preparar.executar(String(v.talhao_id))}
        onFechar={t.escolher.fechar}
      />
      {t.contexto && (
        <OperacoesPlantio
          {...t.contexto}
          operacoes={t.operacoes}
          podeRecomendar={podeRecomendar}
        />
      )}
    </>
  );
}
