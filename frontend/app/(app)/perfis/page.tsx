"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasPerfis, filtrosPerfis } from "@/components/perfis/colunasPerfis";
import {
  camposPerfil,
  paraPerfilPayload,
  paraValoresPerfil,
  valoresNovoPerfil,
  type Perfil,
} from "@/data/perfis/perfil";
import type { Valores } from "@/data/formulario";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import { perfisService } from "@/services/perfis/perfis.service";

export default function PerfisPage() {
  const router = useRouter();
  const { pode } = useAuth();
  const lista = useListaPaginada(perfisService.listar);
  const formulario = useModal<Perfil>();
  const confirmacao = useModal<Perfil>();

  const salvar = useMutacao((valores: Valores) =>
    formulario.item
      ? perfisService.editar(formulario.item.id, paraPerfilPayload(valores))
      : perfisService.criar(paraPerfilPayload(valores)),
  );

  const excluir = useMutacao(
    (perfil: Perfil) => perfisService.excluir(perfil.id),
    "Perfil removido",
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
        titulo="Perfis"
        descricao="Perfis de acesso e gerenciamento de permissões"
        acoes={
          pode("perfis:criar") && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Novo perfil
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasPerfis}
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
        placeholderBusca="Buscar por nome do perfil"
        filtros={
          <FilterBar
            filtros={filtrosPerfis}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onVer={
          pode("perfis:visualizar")
            ? (perfil) => router.push(`/perfis/${perfil.id}`)
            : undefined
        }
        onEditar={pode("perfis:editar") ? formulario.abrir : undefined}
        onExcluir={pode("perfis:deletar") ? confirmacao.abrir : undefined}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar perfil" : "Novo perfil"}
        campos={camposPerfil}
        valoresIniciais={
          formulario.item ? paraValoresPerfil(formulario.item) : valoresNovoPerfil
        }
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={confirmacao.aberto}
        titulo="Excluir perfil"
        descricao={`Tem certeza que deseja excluir o perfil "${confirmacao.item?.nome ?? ""}"?`}
        textoConfirmar="Excluir"
        carregando={excluir.enviando}
        onConfirmar={aoExcluir}
        onCancelar={confirmacao.fechar}
      />
    </>
  );
}
