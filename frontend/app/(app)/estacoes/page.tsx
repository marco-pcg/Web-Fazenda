"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasEstacoes, filtrosEstacoes } from "@/components/estacoes/colunasEstacoes";
import {
  camposEstacao,
  paraEstacaoPayload,
  validarEstacao,
  valoresNovaEstacao,
} from "@/data/estacoes/estacao";
import type { Valores } from "@/data/formulario";
import { estacoesService } from "@/services/estacoes/estacoes.service";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";

export default function EstacoesPage() {
  const { pode } = useAuth();
  const lista = useListaPaginada(estacoesService.listar);
  const formulario = useModal();
  const salvar = useMutacao((valores: Valores) =>
    estacoesService.criar(paraEstacaoPayload(valores)),
  );

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      formulario.fechar();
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
        titulo="Estações"
        descricao="Ordem do ciclo e fatores de produtividade e água de cada estação"
        acoes={
          pode("estacoes:criar") && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova estação
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasEstacoes}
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
        filtros={
          <FilterBar
            filtros={filtrosEstacoes}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      />

      <FormModal
        aberto={formulario.aberto}
        titulo="Nova estação"
        descricao="Campos com * são obrigatórios. Os fatores são opcionais e valem 1 por padrão."
        campos={camposEstacao}
        valoresIniciais={valoresNovaEstacao}
        validar={validarEstacao}
        enviando={salvar.enviando}
        erroApi={salvar.erro}
        onSalvar={aoSalvar}
        onFechar={fecharFormulario}
      />
    </>
  );
}
