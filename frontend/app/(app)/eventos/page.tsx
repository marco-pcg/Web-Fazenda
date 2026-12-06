"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { EventoClimaticoForm } from "@/components/eventos/EventoClimaticoForm";
import { colunasEventos, filtrosEventos } from "@/components/eventos/colunasEventos";
import { opcoesTipoEvento, rotuloDe } from "@/data/eventos/evento";
import { useAuth } from "@/hooks/useAuth";
import { useTelaEventos } from "@/hooks/useTelaEventos";

export default function EventosPage() {
  const { pode } = useAuth();
  const tela = useTelaEventos();
  const { lista } = tela;
  const evento = tela.confirmacao.item;

  return (
    <>
      <PageHeader
        titulo="Eventos climáticos"
        descricao="Secas, chuvas, geadas e safras que afetam as fazendas da turma"
        acoes={
          pode("eventos:criar") && (
            <Button onClick={tela.abrirFormulario}>
              <Plus aria-hidden="true" />
              Novo evento
            </Button>
          )
        }
      />

      {tela.erroOpcoes && <ErrorState mensagem={tela.erroOpcoes} />}

      <DataTable
        colunas={colunasEventos(tela.nomesTemporadas)}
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
        busca={lista.busca}
        onBuscar={lista.mudarBusca}
        placeholderBusca="Buscar na descrição"
        filtros={
          <FilterBar
            filtros={filtrosEventos(tela.opcoesTemporadas)}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onExcluir={pode("eventos:encerrar") ? tela.confirmacao.abrir : undefined}
        textoExcluir="Encerrar"
        podeExcluir={(item) => item.status === "ATIVO"}
      />

      <EventoClimaticoForm
        aberto={tela.formulario.aberto}
        temporadas={tela.temporadasAtivas}
        enviando={tela.salvar.enviando}
        erroApi={tela.salvar.erro}
        onSalvar={tela.aoSalvar}
        onFechar={tela.fecharFormulario}
      />

      <ConfirmDialog
        aberto={tela.confirmacao.aberto}
        titulo="Encerrar evento climático"
        descricao={`O evento "${evento ? rotuloDe(opcoesTipoEvento, evento.tipo) : ""}" será encerrado e o efeito dele (× ${evento?.multiplicador ?? ""}) será revertido em todas as fazendas da turma.`}
        textoConfirmar="Encerrar"
        carregando={tela.encerrar.enviando}
        onConfirmar={tela.aoEncerrar}
        onCancelar={tela.confirmacao.fechar}
      />
    </>
  );
}
