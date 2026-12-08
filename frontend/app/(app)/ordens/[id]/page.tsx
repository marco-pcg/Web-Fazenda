"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { DetalheOrdem } from "@/components/mercado/DetalheOrdem";
import { podeCancelarOrdem, podeComprarOrdem, type Ordem } from "@/data/ordens/ordem";
import { rotuloDe } from "@/data/rotulos";
import { ordensService } from "@/services/ordens/ordens.service";
import { useAuth } from "@/hooks/useAuth";
import { useCarregamento } from "@/hooks/useCarregamento";
import { useMutacao } from "@/hooks/useMutacao";
import { useFazendasMercado, useProdutos } from "@/hooks/useOpcoesMercado";

export default function DetalheOrdemPage() {
  const { id } = useParams<{ id: string }>();
  const { pode, usuario } = useAuth();
  const perfil = usuario?.perfil ?? "";
  const produtos = useProdutos();
  const fazendas = useFazendasMercado();

  const buscar = useCallback(() => ordensService.obter(id), [id]);
  const { dados: ordem, erro, recarregar } = useCarregamento<Ordem | null>(buscar, null);
  const [cancelando, setCancelando] = useState(false);
  const [comprando, setComprando] = useState(false);

  const cancelar = useMutacao(() => ordensService.cancelar(id), "Oferta cancelada");
  const comprar = useMutacao(
    () => ordensService.comprar({ origem: "ORDEM", origem_id: id }),
    "Compra realizada",
  );

  async function aoCancelar() {
    if (await cancelar.executar()) {
      setCancelando(false);
      recarregar();
    }
  }

  async function aoComprar() {
    if (await comprar.executar()) {
      setComprando(false);
      recarregar();
    }
  }

  const mostrarCancelar =
    ordem && pode("mercado:vender") && podeCancelarOrdem(ordem, usuario?.sub ?? "", perfil);
  const mostrarComprar = ordem && pode("mercado:comprar") && podeComprarOrdem(ordem, perfil);

  return (
    <>
      <PageHeader
        titulo="Detalhe da ordem"
        descricao="Dados da oferta ou da compra"
        acoes={
          <Button variant="outline" asChild>
            <Link href="/ordens">
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      />

      {erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : !ordem ? (
        <LoadingState linhas={5} texto="Carregando ordem..." />
      ) : (
        <DetalheOrdem
          ordem={ordem}
          nomeProduto={rotuloDe(produtos.nomes, ordem.produtoId, "Produto")}
          nomeFazenda={rotuloDe(fazendas.nomes, ordem.fazendaId, "Fazenda")}
          acoes={
            (mostrarCancelar || mostrarComprar) && (
              <div className="flex gap-2">
                {mostrarComprar && <Button onClick={() => setComprando(true)}>Comprar</Button>}
                {mostrarCancelar && (
                  <Button variant="destructive" onClick={() => setCancelando(true)}>
                    Cancelar oferta
                  </Button>
                )}
              </div>
            )
          }
        />
      )}

      <ConfirmDialog
        aberto={cancelando}
        titulo="Cancelar oferta"
        descricao="A oferta será cancelada e a quantidade reservada volta ao estoque."
        textoConfirmar="Cancelar oferta"
        carregando={cancelar.enviando}
        onConfirmar={aoCancelar}
        onCancelar={() => setCancelando(false)}
      />

      <ConfirmDialog
        aberto={comprando}
        titulo="Comprar oferta"
        descricao="A compra abrange a oferta inteira, usa a cotação vigente e não pode ser desfeita."
        textoConfirmar="Comprar"
        carregando={comprar.enviando}
        onConfirmar={aoComprar}
        onCancelar={() => setComprando(false)}
      />
    </>
  );
}
