"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasTurmas, filtrosTurmas } from "@/components/turmas/colunasTurmas";
import {
  camposTurma,
  paraTurmaPayload,
  paraValoresTurma,
  valoresNovaTurma,
  type Turma,
} from "@/data/turmas/turma";
import type { Valores } from "@/data/formulario";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import { turmasService } from "@/services/turmas/turmas.service";

export default function TurmasPage() {
  const router = useRouter();
  const { pode } = useAuth();
  const lista = useListaPaginada(turmasService.listar);
  const formulario = useModal<Turma>();
  const confirmacao = useModal<Turma>();

  const salvar = useMutacao((valores: Valores) =>
    formulario.item
      ? turmasService.editar(formulario.item.id, paraTurmaPayload(valores))
      : turmasService.criar(paraTurmaPayload(valores)),
  );

  const excluir = useMutacao(
    (turma: Turma) => turmasService.excluir(turma.id),
    "Turma removida",
  );

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
    }
  }

  async function aoExcluir() {
    if (confirmacao.item && (await excluir.executar(confirmacao.item))) {
      confirmacao.fechar();
      lista.recarregar();
    }
  }

  function fecharFormulario() {
    formulario.fechar();
    salvar.limparErro();
  }

  return (
    <>
      <PageHeader
        titulo="Turmas"
        descricao="Turmas cadastradas, professores responsáveis e capacidade"
        acoes={
          pode("turmas:criar") && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova turma
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasTurmas}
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
        placeholderBusca="Buscar por nome ou código"
        filtros={
          <FilterBar
            filtros={filtrosTurmas}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onVer={
          pode("turmas:visualizar")
            ? (turma) => router.push(`/turmas/${turma.id}`)
            : undefined
        }
        onEditar={pode("turmas:editar") ? formulario.abrir : undefined}
        onExcluir={pode("turmas:deletar") ? confirmacao.abrir : undefined}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar turma" : "Nova turma"}
        campos={camposTurma}
        valoresIniciais={
          formulario.item ? paraValoresTurma(formulario.item) : valoresNovaTurma
        }
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={confirmacao.aberto}
        titulo="Excluir turma"
        descricao={`Tem certeza que deseja excluir a turma "${confirmacao.item?.nome ?? ""}"?`}
        textoConfirmar="Excluir"
        carregando={excluir.enviando}
        onConfirmar={aoExcluir}
        onCancelar={confirmacao.fechar}
      />
    </>
  );
}
