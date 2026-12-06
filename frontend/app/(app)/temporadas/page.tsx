"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasTemporadas, filtrosTemporadas } from "@/components/temporadas/colunasTemporadas";
import { camposTemporada, textoAvanco, validarTemporada } from "@/data/temporadas/temporada";
import { useAuth } from "@/hooks/useAuth";
import { useTelaTemporadas } from "@/hooks/useTelaTemporadas";

export default function TemporadasPage() {
  const { pode } = useAuth();
  const tela = useTelaTemporadas();
  const { lista } = tela;

  return (
    <>
      <PageHeader
        titulo="Temporadas"
        descricao="Ciclo PLANEJADA → PROCESSANDO → ATIVA → ENCERRADA de cada turma"
        acoes={
          pode("temporadas:criar") && (
            <Button onClick={() => tela.formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova temporada
            </Button>
          )
        }
      />

      {tela.erroOpcoes && <ErrorState mensagem={tela.erroOpcoes} />}

      <DataTable
        colunas={colunasTemporadas({
          turmas: tela.nomesTurmas,
          estacoes: tela.nomesEstacoes,
          avancandoId: tela.avancar.enviando ? tela.confirmacao.item?.id : undefined,
          onAvancar: pode("temporadas:avancar") ? tela.confirmacao.abrir : undefined,
        })}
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
        placeholderBusca="Buscar pelo nome"
        acoesTopo={
          <Button variant="outline" onClick={lista.recarregar}>
            Atualizar
          </Button>
        }
        filtros={
          <FilterBar
            filtros={filtrosTemporadas(tela.opcoesTurmas)}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      />

      <FormModal
        aberto={tela.formulario.aberto}
        titulo="Nova temporada"
        descricao="A temporada começa como PLANEJADA. Campos com * são obrigatórios."
        campos={camposTemporada(tela.opcoesTurmas, tela.opcoesEstacoes)}
        validar={validarTemporada}
        enviando={tela.salvar.enviando}
        erroApi={tela.salvar.erro}
        onSalvar={tela.aoSalvar}
        onFechar={tela.fecharFormulario}
      />

      <ConfirmDialog
        aberto={tela.confirmacao.aberto}
        titulo="Avançar temporada"
        descricao={tela.confirmacao.item ? textoAvanco(tela.confirmacao.item) : ""}
        textoConfirmar="Avançar"
        carregando={tela.avancar.enviando}
        onConfirmar={tela.aoAvancar}
        onCancelar={tela.fecharConfirmacao}
      />
    </>
  );
}
