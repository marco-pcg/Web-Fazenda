"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailSearch, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasUsuarios, filtrosUsuarios } from "@/components/usuarios/colunasUsuarios";
import { UsuarioFormModal } from "@/components/usuarios/UsuarioFormModal";
import type { Perfil } from "@/data/perfis/perfil";
import {
  paraUsuarioCreatePayload,
  paraUsuarioUpdatePayload,
  paraValoresUsuario,
  type UsuarioFormValores,
  type UsuarioSistema,
} from "@/data/usuarios/usuario";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import { perfisService } from "@/services/perfis/perfis.service";
import { usuariosService } from "@/services/usuarios/usuarios.service";

export default function UsuariosPage() {
  const router = useRouter();
  const { pode } = useAuth();
  const lista = useListaPaginada(usuariosService.listar);
  const formulario = useModal<UsuarioSistema>();
  const confirmacao = useModal<UsuarioSistema>();
  const [perfis, setPerfis] = useState<Perfil[]>([]);

  const podeListarPerfis = pode("perfis:listar");

  useEffect(() => {
    if (!podeListarPerfis) return;
    let ativo = true;
    perfisService
      .listarTodos()
      .then((itens) => {
        if (ativo) setPerfis(itens);
      })
      .catch(() => {
        if (ativo) setPerfis([]);
      });
    return () => {
      ativo = false;
    };
  }, [podeListarPerfis]);

  const salvar = useMutacao((valores: UsuarioFormValores) =>
    formulario.item
      ? usuariosService.editar(formulario.item.id, paraUsuarioUpdatePayload(valores))
      : usuariosService.criar(paraUsuarioCreatePayload(valores)),
  );

  const excluir = useMutacao(
    (usuario: UsuarioSistema) => usuariosService.excluir(usuario.id),
    "Usuário removido",
  );

  async function aoSalvar(valores: UsuarioFormValores) {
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
        titulo="Usuários"
        descricao="Gerenciamento de contas cadastradas no sistema"
        acoes={
          <div className="flex flex-wrap gap-2">
            {pode("usuarios:visualizar") && (
              <Button variant="outline" asChild>
                <Link href="/usuarios/buscar-email">
                  <MailSearch aria-hidden="true" />
                  Buscar por e-mail
                </Link>
              </Button>
            )}
            {pode("usuarios:criar") && (
              <Button onClick={() => formulario.abrir()}>
                <Plus aria-hidden="true" />
                Novo usuário
              </Button>
            )}
          </div>
        }
      />

      <DataTable
        colunas={colunasUsuarios}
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
        placeholderBusca="Buscar por nome ou e-mail"
        filtros={
          <FilterBar
            filtros={filtrosUsuarios}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onVer={
          pode("usuarios:visualizar")
            ? (usuario) => router.push(`/usuarios/${usuario.id}`)
            : undefined
        }
        onEditar={pode("usuarios:editar") ? formulario.abrir : undefined}
        onExcluir={pode("usuarios:deletar") ? confirmacao.abrir : undefined}
      />

      <UsuarioFormModal
        aberto={formulario.aberto}
        editando={!!formulario.item}
        valoresIniciais={paraValoresUsuario(formulario.item)}
        perfis={perfis}
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={confirmacao.aberto}
        titulo="Excluir usuário"
        descricao={`Tem certeza que deseja excluir o usuário "${confirmacao.item?.nome ?? ""}"?`}
        textoConfirmar="Excluir"
        carregando={excluir.enviando}
        onConfirmar={aoExcluir}
        onCancelar={confirmacao.fechar}
      />
    </>
  );
}
