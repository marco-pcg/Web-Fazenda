"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { MercadoDashboard } from "@/components/mercado/MercadoDashboard";
import { montarCotacoesProdutos } from "@/data/cotacoes/cotacao";
import { formatarQuantidade } from "@/data/moeda";
import { ordensService } from "@/services/ordens/ordens.service";
import { useAuth } from "@/hooks/useAuth";
import { useDadosMercado } from "@/hooks/useDadosMercado";
import { useMutacao } from "@/hooks/useMutacao";
import { useFazendasMercado, useProdutos } from "@/hooks/useOpcoesMercado";

export default function MercadoPage() {
  const router = useRouter();
  const { pode, usuario } = useAuth();
  const produtos = useProdutos();
  const fazendas = useFazendasMercado();
  const [fazendaEscolhida, setFazendaEscolhida] = useState<string>();

  const fazenda =
    fazendas.fazendas.find((item) => item.id === fazendaEscolhida) ??
    fazendas.fazendas[0] ??
    null;
  const dados = useDadosMercado(fazenda, fazendas.carregado);

  const cotacoes = useMemo(
    () => montarCotacoesProdutos(produtos.produtos, dados.cotacoes),
    [produtos.produtos, dados.cotacoes],
  );

  const criarOferta = useMutacao(
    (produtoId: string, quantidade: number) =>
      ordensService.vender({
        fazenda_id: fazenda?.id ?? "",
        produto_id: produtoId,
        quantidade,
      }),
    false,
  );

  async function aoCriarOferta(produtoId: string, quantidade: number) {
    const criou = await criarOferta.executar(produtoId, quantidade);
    if (criou) {
      const produto = cotacoes.find((item) => item.produtoId === produtoId);
      const nome = produto?.nome ?? "produto";
      const unidade = produto?.unidade ?? "";
      toast.success(
        `Oferta criada: ${formatarQuantidade(quantidade)} ${unidade} de ${nome} reservados`,
        {
          description: "A quantidade sai do estoque até um comprador adquirir a oferta.",
          action: { label: "Ver em Ordens", onClick: () => router.push("/ordens") },
        },
      );
      dados.recarregar();
    }
    return criou;
  }

  const erro = produtos.erro ?? fazendas.erro ?? dados.erro;
  const carregando = dados.carregando || !produtos.carregado || !fazendas.carregado;
  const podeVender = usuario?.perfil === "aluno" && pode("mercado:vender") && fazenda !== null;

  return (
    <>
      <PageHeader
        titulo="Mercado"
        descricao="Cotações, estoque e criação de ofertas"
      />

      {erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={dados.recarregar} />
      ) : carregando ? (
        <LoadingState linhas={6} texto="Carregando mercado..." />
      ) : (
        <MercadoDashboard
          cotacoes={cotacoes}
          estoque={dados.estoque}
          fazendas={fazendas.opcoes}
          fazendaId={fazenda?.id}
          onMudarFazenda={setFazendaEscolhida}
          podeVender={podeVender}
          criandoOferta={criarOferta.enviando}
          erroOferta={criarOferta.erro?.mensagem}
          onCriarOferta={aoCriarOferta}
        />
      )}
    </>
  );
}
