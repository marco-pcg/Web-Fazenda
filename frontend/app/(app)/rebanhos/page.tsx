"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { ListaRebanhos } from "@/components/rebanhos/ListaRebanhos";
import { RebanhoCard } from "@/components/rebanhos/RebanhoCard";
import { filtrosRebanhos } from "@/components/rebanhos/filtrosRebanhos";
import { camposRebanho, validarRebanho } from "@/data/rebanhos/rebanho";
import { useAuth } from "@/hooks/useAuth";
import { useTelaRebanhos } from "@/hooks/useTelaRebanhos";

export default function RebanhosPage() {
  const { pode } = useAuth();
  const tela = useTelaRebanhos();
  const { lista } = tela;

  return (
    <>
      <PageHeader
        titulo="Rebanhos"
        descricao="Animais de cada fazenda, saúde e alimentação da temporada"
        acoes={
          pode("rebanhos:criar") && (
            <Button onClick={() => tela.formulario.abrir()}>
              <Plus aria-hidden="true" />
              Adicionar animais
            </Button>
          )
        }
      />

      {tela.erroOpcoes && <ErrorState mensagem={tela.erroOpcoes} />}

      <ListaRebanhos
        carregando={lista.carregando}
        erro={lista.erro}
        quantidade={lista.itens.length}
        total={lista.total}
        pagina={lista.pagina}
        limite={lista.limite}
        totalPaginas={lista.totalPaginas}
        busca={lista.busca}
        onBuscar={lista.mudarBusca}
        onTentarNovamente={lista.recarregar}
        onMudarPagina={lista.mudarPagina}
        onMudarLimite={lista.mudarLimite}
        filtros={
          <FilterBar
            filtros={filtrosRebanhos(tela.opcoesFazendas, tela.opcoesTodasEspecies)}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
      >
        {lista.itens.map((rebanho) => (
          <RebanhoCard
            key={rebanho.id}
            rebanho={rebanho}
            especie={tela.especieDe(rebanho)}
            fazenda={tela.nomesFazendas[rebanho.fazendaId]}
            estoqueRacao={tela.racao[rebanho.fazendaId]}
            erro={tela.erroDe(rebanho)}
            alimentando={tela.alimentar.enviando && tela.confirmacao.item?.id === rebanho.id}
            onAlimentar={
              pode("rebanhos:alimentar") ? () => tela.confirmacao.abrir(rebanho) : undefined
            }
          />
        ))}
      </ListaRebanhos>

      <FormModal
        aberto={tela.formulario.aberto}
        titulo="Adicionar animais"
        descricao="Se a fazenda já tem essa espécie, a quantidade é somada ao rebanho existente."
        campos={camposRebanho(tela.opcoesFazendas, tela.opcoesEspecies)}
        validar={validarRebanho}
        enviando={tela.salvar.enviando}
        erroApi={tela.salvar.erro}
        onSalvar={tela.aoSalvar}
        onFechar={tela.fecharFormulario}
      />

      <ConfirmDialog
        aberto={tela.confirmacao.aberto}
        titulo="Alimentar rebanho"
        descricao="A ração sai do estoque da fazenda e o rebanho só pode ser alimentado uma vez por temporada. Se faltar ração, ele fica subnutrido."
        textoConfirmar="Alimentar"
        carregando={tela.alimentar.enviando}
        onConfirmar={tela.aoAlimentar}
        onCancelar={tela.confirmacao.fechar}
      />
    </>
  );
}
