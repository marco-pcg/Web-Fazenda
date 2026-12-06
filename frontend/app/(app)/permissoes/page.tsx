"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  colunasPermissoes,
  filtrosPermissoes,
} from "@/components/permissoes/colunasPermissoes";
import {
  camposPermissao,
  paraPermissaoPayload,
  paraValoresPermissao,
  valoresNovaPermissao,
  type Permissao,
} from "@/data/permissoes/permissao";
import type { Valores } from "@/data/formulario";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import { permissoesService } from "@/services/permissoes/permissoes.service";

export default function PermissoesPage() {
  const router = useRouter();
  const { pode } = useAuth();
  const lista = useListaPaginada(permissoesService.listar);
  const formulario = useModal<Permissao>();
  const confirmacao = useModal<Permissao>();

  const salvar = useMutacao((valores: Valores) =>
    formulario.item
      ? permissoesService.editar(formulario.item.id, paraPermissaoPayload(valores))
      : permissoesService.criar(paraPermissaoPayload(valores)),
  );

  const excluir = useMutacao(
    (permissao: Permissao) => permissoesService.excluir(permissao.id),
    "Permissão removida",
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
        titulo="Permissões"
        descricao="Ações controladas por módulo no sistema"
        acoes={
          pode("permissoes:criar") && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova permissão
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasPermissoes}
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
        placeholderBusca="Buscar por nome, módulo ou ação"
        filtros={
          <FilterBar
            filtros={filtrosPermissoes}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onVer={
          pode("permissoes:visualizar")
            ? (permissao) => router.push(`/permissoes/${permissao.id}`)
            : undefined
        }
        onEditar={pode("permissoes:editar") ? formulario.abrir : undefined}
        onExcluir={pode("permissoes:deletar") ? confirmacao.abrir : undefined}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar permissão" : "Nova permissão"}
        campos={camposPermissao}
        valoresIniciais={
          formulario.item
            ? paraValoresPermissao(formulario.item)
            : valoresNovaPermissao
        }
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={confirmacao.aberto}
        titulo="Excluir permissão"
        descricao={`Tem certeza que deseja excluir a permissão "${confirmacao.item?.nome ?? ""}"?`}
        textoConfirmar="Excluir"
        carregando={excluir.enviando}
        onConfirmar={aoExcluir}
        onCancelar={confirmacao.fechar}
      />
    </>
  );
}
