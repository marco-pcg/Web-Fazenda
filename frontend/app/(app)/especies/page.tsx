"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasEspecies, filtrosEspecies } from "@/components/especies/colunasEspecies";
import {
  camposEspecie,
  paraEspeciePayload,
  paraValoresEspecie,
  valoresNovaEspecie,
  type Especie,
} from "@/data/especies/especie";
import type { Valores } from "@/data/formulario";
import { especiesService } from "@/services/especies/especies.service";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";

export default function EspeciesPage() {
  const { pode } = useAuth();
  const lista = useListaPaginada(especiesService.listar);
  const formulario = useModal<Especie>();
  const confirmacao = useModal<Especie>();
  const salvar = useMutacao((valores: Valores) =>
    formulario.item
      ? especiesService.editar(formulario.item.id, paraEspeciePayload(valores))
      : especiesService.criar(paraEspeciePayload(valores)),
  );
  const desativar = useMutacao(
    (especie: Especie) => especiesService.editar(especie.id, { ativo: false }),
    "Espécie desativada",
  );

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
    }
  }

  async function aoDesativar() {
    if (confirmacao.item && (await desativar.executar(confirmacao.item))) {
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
        titulo="Espécies"
        descricao="Animais que podem ser criados nas fazendas"
        acoes={
          pode("especies:criar") && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova espécie
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasEspecies}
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
        placeholderBusca="Buscar por nome ou produto"
        filtros={
          <FilterBar
            filtros={filtrosEspecies}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onEditar={pode("especies:editar") ? formulario.abrir : undefined}
        onExcluir={pode("especies:editar") ? confirmacao.abrir : undefined}
        textoExcluir="Desativar"
        podeExcluir={(especie) => especie.ativo}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar espécie" : "Nova espécie"}
        campos={camposEspecie}
        valoresIniciais={
          formulario.item ? paraValoresEspecie(formulario.item) : valoresNovaEspecie
        }
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={confirmacao.aberto}
        titulo="Desativar espécie"
        descricao={`A espécie "${confirmacao.item?.nome ?? ""}" ficará inativa. Você pode reativá-la editando o cadastro.`}
        textoConfirmar="Desativar"
        carregando={desativar.enviando}
        onConfirmar={aoDesativar}
        onCancelar={confirmacao.fechar}
      />
    </>
  );
}
