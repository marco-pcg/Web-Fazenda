"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable, type Coluna } from "@/components/shared/DataTable";
import { FilterBar, type Filtro } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import type { Campo, Valores } from "@/data/formulario";
import type { useCadastroFazenda } from "@/hooks/useCadastroFazenda";
type Props<T extends { id: string }> = {
  titulo: string;
  cadastro: ReturnType<typeof useCadastroFazenda<T>>;
  campos: Campo[];
  colunas: Coluna<T>[];
  filtros: Filtro[];
  paraValores: (t: T) => Valores;
  criar: boolean;
  editar: boolean;
  deletar: boolean;
  onVer?: (t: T) => void;
};
export function CadastroFazenda<T extends { id: string }>({
  titulo,
  cadastro: c,
  campos,
  colunas,
  filtros,
  paraValores,
  criar,
  editar,
  deletar,
  onVer,
}: Props<T>) {
  const l = c.lista;
  return (
    <>
      <PageHeader
        titulo={titulo}
        acoes={
          criar && (
            <Button onClick={() => c.abrir()}>
              <Plus aria-hidden="true" />
              Novo cadastro
            </Button>
          )
        }
      />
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
            filtros={filtros}
            valores={l.filtros}
            onMudar={l.mudarFiltro}
            onLimpar={l.limparFiltros}
          />
        }
        onEditar={editar ? c.abrir : undefined}
        onExcluir={deletar ? c.confirmar : undefined}
        onVer={onVer}
      />
      <FormModal
        aberto={c.formulario.aberto}
        titulo={
          c.formulario.item ? `Editar — ${titulo}` : `Novo cadastro — ${titulo}`
        }
        campos={campos}
        valoresIniciais={
          c.formulario.item ? paraValores(c.formulario.item) : undefined
        }
        enviando={c.salvar.enviando}
        erroApi={c.erroValidacao ?? c.salvar.erro}
        onSalvar={c.aoSalvar}
        onFechar={c.formulario.fechar}
      />
      {c.excluir.erro && <ErrorState mensagem={c.excluir.erro.mensagem} />}
      <ConfirmDialog
        aberto={c.confirmacao.aberto}
        titulo={`Excluir — ${titulo}`}
        descricao={
          c.excluir.erro?.mensagem ??
          "Confirma a exclusão? Cadastros com histórico de plantios não podem ser excluídos."
        }
        carregando={c.excluir.enviando}
        onConfirmar={c.aoExcluir}
        onCancelar={c.confirmacao.fechar}
      />
    </>
  );
}
