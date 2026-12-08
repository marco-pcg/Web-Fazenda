"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTable } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FormModal } from "@/components/shared/FormModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { colunasOrdens, filtrosOrdens } from "@/components/mercado/colunasOrdens";
import type { Valores } from "@/data/formulario";
import { formatarQuantidade } from "@/data/moeda";
import {
  camposVenda,
  paraVendaPayload,
  podeCancelarOrdem,
  validarVenda,
  type Ordem,
} from "@/data/ordens/ordem";
import { rotuloDe } from "@/data/rotulos";
import { ordensService } from "@/services/ordens/ordens.service";
import { useAuth } from "@/hooks/useAuth";
import { useListaPaginada } from "@/hooks/useListaPaginada";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import { useEstoqueDoUsuario, useFazendasMercado, useProdutos } from "@/hooks/useOpcoesMercado";

export default function OrdensPage() {
  const router = useRouter();
  const { pode, usuario } = useAuth();
  const perfil = usuario?.perfil ?? "";
  const usuarioId = usuario?.sub ?? "";
  const podeVender = perfil === "aluno" && pode("mercado:vender");
  const podeComprar = perfil === "comprador" && pode("mercado:comprar");

  const lista = useListaPaginada(ordensService.listar);
  const produtos = useProdutos();
  const fazendas = useFazendasMercado();
  const estoque = useEstoqueDoUsuario(perfil === "aluno");
  const formulario = useModal<Ordem>();
  const cancelamento = useModal<Ordem>();
  const compra = useModal<Ordem>();

  const vender = useMutacao(
    (valores: Valores) => ordensService.vender(paraVendaPayload(valores)),
    "Oferta criada",
  );
  const cancelar = useMutacao(
    (ordem: Ordem) => ordensService.cancelar(ordem.id),
    "Oferta cancelada",
  );
  const comprar = useMutacao(
    (ordem: Ordem) => ordensService.comprar({ origem: "ORDEM", origem_id: ordem.id }),
    "Compra realizada",
  );

  const campos = useMemo(
    () => camposVenda(produtos.opcoesAtivos, fazendas.opcoes),
    [produtos.opcoesAtivos, fazendas.opcoes],
  );
  const filtros = useMemo(() => filtrosOrdens(produtos.opcoes), [produtos.opcoes]);

  const produtoCancelamento = rotuloDe(produtos.nomes, cancelamento.item?.produtoId, "Produto");
  const quantidadeCancelamento = formatarQuantidade(cancelamento.item?.quantidade ?? 0);
  const produtoCompra = rotuloDe(produtos.nomes, compra.item?.produtoId, "Produto");
  const quantidadeCompra = formatarQuantidade(compra.item?.quantidade ?? 0);

  async function aoVender(valores: Valores) {
    if (await vender.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
      estoque.recarregar();
    }
  }

  async function aoCancelar() {
    if (cancelamento.item && (await cancelar.executar(cancelamento.item))) {
      cancelamento.fechar();
      lista.recarregar();
      estoque.recarregar();
    }
  }

  async function aoComprar() {
    if (compra.item && (await comprar.executar(compra.item))) {
      compra.fechar();
      lista.recarregar();
    }
  }

  function fecharFormulario() {
    formulario.fechar();
    vender.limparErro();
  }

  return (
    <>
      <PageHeader
        titulo="Ordens"
        descricao="Ofertas de venda e compras realizadas no mercado"
        acoes={
          podeVender && (
            <Button onClick={() => formulario.abrir()}>
              <Plus aria-hidden="true" />
              Nova venda
            </Button>
          )
        }
      />

      <DataTable
        colunas={colunasOrdens(
          produtos.nomes,
          fazendas.nomes,
          perfil,
          podeComprar ? compra.abrir : undefined,
        )}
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
            filtros={filtros}
            valores={lista.filtros}
            onMudar={lista.mudarFiltro}
            onLimpar={lista.limparFiltros}
          />
        }
        onVer={(ordem) => router.push(`/ordens/${ordem.id}`)}
        onExcluir={pode("mercado:vender") ? cancelamento.abrir : undefined}
        textoExcluir="Cancelar oferta"
        podeExcluir={(ordem) => podeCancelarOrdem(ordem, usuarioId, perfil)}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo="Nova venda"
        descricao="A quantidade informada fica reservada no estoque até a oferta ser comprada ou cancelada."
        campos={campos}
        valoresIniciais={
          fazendas.opcoes.length === 1 ? { fazenda_id: fazendas.opcoes[0].valor } : undefined
        }
        validar={(valores) => validarVenda(valores, estoque.estoque)}
        textoSalvar="Criar oferta"
        enviando={vender.enviando}
        erroApi={vender.erro}
        onSalvar={aoVender}
        onFechar={fecharFormulario}
      />

      <ConfirmDialog
        aberto={cancelamento.aberto}
        titulo="Cancelar oferta"
        descricao={`A oferta de ${quantidadeCancelamento} de ${produtoCancelamento} será cancelada e a quantidade volta ao estoque.`}
        textoConfirmar="Cancelar oferta"
        carregando={cancelar.enviando}
        onConfirmar={aoCancelar}
        onCancelar={cancelamento.fechar}
      />

      <ConfirmDialog
        aberto={compra.aberto}
        titulo="Comprar oferta"
        descricao={`Você vai comprar ${quantidadeCompra} de ${produtoCompra} pela cotação vigente. A compra abrange a oferta inteira e não pode ser desfeita.`}
        textoConfirmar="Comprar"
        carregando={comprar.enviando}
        onConfirmar={aoComprar}
        onCancelar={compra.fechar}
      />
    </>
  );
}
