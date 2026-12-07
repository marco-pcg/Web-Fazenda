"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FormModal } from "@/components/shared/FormModal";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { VendaConjuntaCard } from "@/components/mercado/VendaConjuntaCard";
import { calcularPreco } from "@/data/cotacoes/cotacao";
import {
  camposContribuicao,
  paraContribuicaoPayload,
  type VendaConjuntaDetalhe,
} from "@/data/cooperativa/vendaConjunta";
import { saldoDoProduto } from "@/data/estoque/estoque";
import type { Valores } from "@/data/formulario";
import { camposQuantidade, validarQuantidade, type Ordem } from "@/data/ordens/ordem";
import { rotuloDe } from "@/data/rotulos";
import { cooperativaService } from "@/services/cooperativa/cooperativa.service";
import { cotacoesService } from "@/services/cotacoes/cotacoes.service";
import { ordensService } from "@/services/ordens/ordens.service";
import { useAuth } from "@/hooks/useAuth";
import { useCarregamento } from "@/hooks/useCarregamento";
import { useModal } from "@/hooks/useModal";
import { useMutacao } from "@/hooks/useMutacao";
import { useEstoqueDoUsuario, useFazendasMercado, useProdutos } from "@/hooks/useOpcoesMercado";

type DadosVenda = {
  venda: VendaConjuntaDetalhe;
  precoCotacao: number | null;
};

export default function DetalheVendaConjuntaPage() {
  const { id } = useParams<{ id: string }>();
  const { pode, usuario } = useAuth();
  const perfil = usuario?.perfil ?? "";
  const usuarioId = usuario?.sub ?? "";

  const produtos = useProdutos();
  const fazendas = useFazendasMercado();
  const estoque = useEstoqueDoUsuario(perfil === "aluno");

  const buscar = useCallback(async (): Promise<DadosVenda | null> => {
    const venda = await cooperativaService.obter(id);
    const cotacoes = await cotacoesService.listar({
      page: 1,
      limit: 1,
      produto_id: venda.produtoId,
      turma_id: venda.turmaId,
      temporada: venda.temporada,
    });
    return { venda, precoCotacao: cotacoes.itens[0]?.precoAtual ?? null };
  }, [id]);
  const { dados, erro, recarregar } = useCarregamento<DadosVenda | null>(buscar, null);

  const contribuir = useModal<null>();
  const alterar = useModal<Ordem>();
  const retirar = useModal<Ordem>();
  const distribuir = useModal<null>();
  const comprar = useModal<null>();

  const aoConcluir = () => {
    recarregar();
    estoque.recarregar();
  };

  const salvarContribuicao = useMutacao(
    (valores: Valores) => cooperativaService.contribuir(id, paraContribuicaoPayload(valores)),
    "Contribuição registrada",
  );
  const salvarAlteracao = useMutacao(
    (ordem: Ordem, valores: Valores) =>
      cooperativaService.alterarContribuicao(id, ordem.id, Number(valores.quantidade)),
    "Contribuição alterada",
  );
  const retirarContribuicao = useMutacao(
    (ordem: Ordem) => cooperativaService.retirarContribuicao(id, ordem.id),
    "Contribuição retirada",
  );
  const distribuirVenda = useMutacao(() => cooperativaService.distribuir(id), "Venda distribuída");
  const comprarLote = useMutacao(
    () => ordensService.comprar({ origem: "VENDA_CONJUNTA", origem_id: id }),
    "Compra realizada",
  );

  const venda = dados?.venda ?? null;
  const produto = produtos.produtos.find((item) => item.id === venda?.produtoId);
  const precoUnitario =
    dados?.precoCotacao ?? (produto ? calcularPreco(produto.precoBase, produto.sensibilidade, 0) : null);
  const camposDeContribuicao = useMemo(
    () => camposContribuicao(fazendas.opcoes),
    [fazendas.opcoes],
  );

  async function aoContribuir(valores: Valores) {
    if (await salvarContribuicao.executar(valores)) {
      contribuir.fechar();
      aoConcluir();
    }
  }

  async function aoAlterar(valores: Valores) {
    if (alterar.item && (await salvarAlteracao.executar(alterar.item, valores))) {
      alterar.fechar();
      aoConcluir();
    }
  }

  async function aoRetirar() {
    if (retirar.item && (await retirarContribuicao.executar(retirar.item))) {
      retirar.fechar();
      aoConcluir();
    }
  }

  async function aoDistribuir() {
    if (await distribuirVenda.executar()) {
      distribuir.fechar();
      aoConcluir();
    }
  }

  async function aoComprar() {
    if (await comprarLote.executar()) {
      comprar.fechar();
      aoConcluir();
    }
  }

  const saldoContribuir = (valores: Valores) =>
    valores.fazenda_id
      ? saldoDoProduto(estoque.estoque, String(valores.fazenda_id), venda?.produtoId ?? "")
      : undefined;

  return (
    <>
      <PageHeader
        titulo="Venda conjunta"
        descricao="Contribuições, taxa da cooperativa e valor líquido de cada fazenda"
        acoes={
          <Button variant="outline" asChild>
            <Link href="/vendas-conjuntas">
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      />

      {erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : !venda ? (
        <LoadingState linhas={5} texto="Carregando venda conjunta..." />
      ) : (
        <VendaConjuntaCard
          venda={venda}
          nomeProduto={rotuloDe(produtos.nomes, venda.produtoId, "Produto")}
          unidade={produto?.unidade}
          nomesFazendas={fazendas.nomes}
          precoUnitario={precoUnitario}
          usuarioId={usuarioId}
          perfil={perfil}
          podeParticipar={pode("cooperativa:participar")}
          podeDistribuir={pode("cooperativa:distribuir")}
          podeComprar={pode("mercado:comprar")}
          onContribuir={() => contribuir.abrir()}
          onAlterar={alterar.abrir}
          onRetirar={retirar.abrir}
          onDistribuir={() => distribuir.abrir()}
          onComprar={() => comprar.abrir()}
        />
      )}

      <FormModal
        aberto={contribuir.aberto}
        titulo="Contribuir com o lote"
        descricao="A quantidade informada é reservada no estoque da fazenda."
        campos={camposDeContribuicao}
        valoresIniciais={
          fazendas.opcoes.length === 1 ? { fazenda_id: fazendas.opcoes[0].valor } : undefined
        }
        validar={(valores) => validarQuantidade(valores, saldoContribuir(valores))}
        textoSalvar="Contribuir"
        enviando={salvarContribuicao.enviando}
        erroApi={salvarContribuicao.erro}
        onSalvar={aoContribuir}
        onFechar={() => {
          contribuir.fechar();
          salvarContribuicao.limparErro();
        }}
      />

      <FormModal
        aberto={alterar.aberto}
        titulo="Alterar contribuição"
        descricao="O estoque é ajustado pela diferença entre a quantidade antiga e a nova."
        campos={camposQuantidade}
        valoresIniciais={alterar.item ? { quantidade: String(alterar.item.quantidade) } : undefined}
        validar={(valores) =>
          validarQuantidade(
            valores,
            saldoDoProduto(
              estoque.estoque,
              alterar.item?.fazendaId ?? "",
              venda?.produtoId ?? "",
            ) + (alterar.item?.quantidade ?? 0),
          )
        }
        enviando={salvarAlteracao.enviando}
        erroApi={salvarAlteracao.erro}
        onSalvar={aoAlterar}
        onFechar={() => {
          alterar.fechar();
          salvarAlteracao.limparErro();
        }}
      />

      <ConfirmDialog
        aberto={retirar.aberto}
        titulo="Retirar contribuição"
        descricao="A quantidade volta ao estoque da fazenda. Se for a última contribuição, a venda conjunta é cancelada."
        textoConfirmar="Retirar"
        carregando={retirarContribuicao.enviando}
        onConfirmar={aoRetirar}
        onCancelar={retirar.fechar}
      />

      <ConfirmDialog
        aberto={distribuir.aberto}
        titulo="Distribuir venda conjunta"
        descricao="A cooperativa retém 5% do valor bruto e o restante é repassado a cada fazenda, proporcional à contribuição. Isso não pode ser desfeito."
        textoConfirmar="Distribuir"
        carregando={distribuirVenda.enviando}
        onConfirmar={aoDistribuir}
        onCancelar={distribuir.fechar}
      />

      <ConfirmDialog
        aberto={comprar.aberto}
        titulo="Comprar lote"
        descricao="A compra abrange o lote inteiro, usa a cotação vigente e não pode ser desfeita."
        textoConfirmar="Comprar"
        carregando={comprarLote.enviando}
        onConfirmar={aoComprar}
        onCancelar={comprar.fechar}
      />
    </>
  );
}
