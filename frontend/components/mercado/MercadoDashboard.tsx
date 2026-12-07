"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { MoneyText } from "@/components/shared/MoneyText";
import { CurvaPreco } from "@/components/mercado/CurvaPreco";
import { SimuladorOferta } from "@/components/mercado/SimuladorOferta";
import { calcularPreco, type CotacaoProduto } from "@/data/cotacoes/cotacao";
import type { ItemEstoque } from "@/data/estoque/estoque";
import type { Opcao } from "@/data/formulario";
import { formatarQuantidade } from "@/data/moeda";
import { cn } from "@/lib/utils";

type MercadoDashboardProps = {
  cotacoes: CotacaoProduto[];
  estoque: ItemEstoque[] | null;
  fazendas?: Opcao[];
  fazendaId?: string;
  onMudarFazenda?: (fazendaId: string) => void;
  podeVender?: boolean;
  criandoOferta?: boolean;
  erroOferta?: string | null;
  onCriarOferta: (produtoId: string, quantidade: number) => Promise<boolean> | boolean;
};

export function MercadoDashboard({
  cotacoes,
  estoque,
  fazendas = [],
  fazendaId,
  onMudarFazenda,
  podeVender = false,
  criandoOferta = false,
  erroOferta,
  onCriarOferta,
}: MercadoDashboardProps) {
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [quantidadeSimulada, setQuantidadeSimulada] = useState(0);

  if (cotacoes.length === 0) {
    return (
      <EmptyState
        titulo="Nenhum produto ativo no mercado"
        descricao="Peça ao administrador para cadastrar produtos."
      />
    );
  }

  const selecionado = cotacoes.find((item) => item.produtoId === escolhido) ?? cotacoes[0];
  const mostrarOferta = podeVender && estoque !== null;

  function saldoDe(produtoId: string) {
    return (estoque ?? [])
      .filter((item) => item.produtoId === produtoId)
      .reduce((soma, item) => soma + item.quantidade, 0);
  }

  function escolherProduto(produtoId: string) {
    if (produtoId === selecionado.produtoId) return;
    setEscolhido(produtoId);
    setQuantidadeSimulada(0);
  }

  function simular(produtoId: string, quantidade: number) {
    setEscolhido(produtoId);
    setQuantidadeSimulada(quantidade);
  }

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100vh-11.5rem)]">
      {fazendas.length > 1 && onMudarFazenda && (
        <div className="flex max-w-xs flex-col gap-1.5">
          <Label htmlFor="mercado-fazenda">Fazenda</Label>
          <Select value={fazendaId} onValueChange={onMudarFazenda}>
            <SelectTrigger id="mercado-fazenda" className="w-full">
              <SelectValue placeholder="Selecione uma fazenda" />
            </SelectTrigger>
            <SelectContent>
              {fazendas.map((fazenda) => (
                <SelectItem key={fazenda.valor} value={fazenda.valor}>
                  {fazenda.rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[3fr_1fr]">
        <Card className="lg:h-full lg:overflow-y-auto">
          <CardHeader>
            <CardTitle>Curva de preço de {selecionado.nome}</CardTitle>
            <CardDescription>
              Preço = preço base ÷ (1 + sensibilidade × quantidade vendida). O ponto cheio marca o
              preço atual. Clique em um produto ao lado para trocar a curva.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm">
              Cotação atual:{" "}
              <span className="text-lg font-semibold">
                <MoneyText valor={selecionado.precoAtual} anterior={selecionado.precoBase} />
              </span>{" "}
              / {selecionado.unidade}
            </p>
            <CurvaPreco
              nome={selecionado.nome}
              precoBase={selecionado.precoBase}
              sensibilidade={selecionado.sensibilidade}
              quantidadeVendida={selecionado.quantidadeVendida}
              precoAtual={selecionado.precoAtual}
              quantidadeSimulada={quantidadeSimulada}
              precoSimulado={calcularPreco(
                selecionado.precoBase,
                selecionado.sensibilidade,
                selecionado.quantidadeVendida + quantidadeSimulada,
              )}
            />
          </CardContent>
        </Card>

        <section
          aria-label="Cotações atuais"
          className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto rounded-lg border p-4 lg:h-full lg:max-h-none"
        >
          {mostrarOferta && (
            <p className="text-xs text-muted-foreground">
              A simulação usa a cotação atual. O valor final é o da cotação no momento em que um
              comprador adquirir a oferta.
            </p>
          )}
          {cotacoes.map((item) => {
            const ativo = item.produtoId === selecionado.produtoId;
            return (
              <article
                key={item.produtoId}
                aria-label={item.nome}
                onClick={() => escolherProduto(item.produtoId)}
                className={cn(
                  "flex cursor-pointer flex-col gap-3 rounded-lg border bg-card p-4 transition-colors hover:border-primary hover:bg-accent",
                  ativo && "border-primary ring-1 ring-primary",
                )}
              >
                <button
                  type="button"
                  aria-pressed={ativo}
                  aria-label={`Ver curva de ${item.nome}`}
                  onClick={() => escolherProduto(item.produtoId)}
                  className="flex cursor-pointer flex-col gap-1 rounded-md text-left outline-offset-4"
                >
                  <span className="text-sm text-muted-foreground">{item.nome}</span>
                  <span className="text-2xl font-semibold">
                    <MoneyText valor={item.precoAtual} anterior={item.precoBase} />
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      / {item.unidade}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Vendido na temporada: {formatarQuantidade(item.quantidadeVendida)} {item.unidade}
                  </span>
                  {estoque !== null && (
                    <span className="text-xs text-muted-foreground">
                      Em estoque: {formatarQuantidade(saldoDe(item.produtoId))} {item.unidade}
                    </span>
                  )}
                </button>

                {mostrarOferta && (
                  <SimuladorOferta
                    cotacao={item}
                    saldo={saldoDe(item.produtoId)}
                    criando={criandoOferta}
                    erroApi={erroOferta}
                    onMudarQuantidade={(quantidade) => simular(item.produtoId, quantidade)}
                    onCriarOferta={(quantidade) => onCriarOferta(item.produtoId, quantidade)}
                  />
                )}
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
