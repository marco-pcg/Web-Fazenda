"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MoneyText } from "@/components/shared/MoneyText";
import type { Cotacao } from "@/data/cotacoes/cotacao";
import type { Opcao } from "@/data/formulario";
import { formatarQuantidade } from "@/data/moeda";

type ConsultaCotacaoAtualProps = {
  produtos: Opcao[];
  fazendas: Opcao[];
  precosBase: Record<string, number>;
  consultando?: boolean;
  erro?: string | null;
  resultado?: Cotacao | null;
  onConsultar: (produtoId: string, fazendaId: string) => void;
};

export function ConsultaCotacaoAtual({
  produtos,
  fazendas,
  precosBase,
  consultando = false,
  erro,
  resultado,
  onConsultar,
}: ConsultaCotacaoAtualProps) {
  const [produtoEscolhido, setProdutoEscolhido] = useState("");
  const [fazendaEscolhida, setFazendaEscolhida] = useState("");
  const produtoId = produtoEscolhido || produtos[0]?.valor || "";
  const fazendaId = fazendaEscolhida || fazendas[0]?.valor || "";

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (produtoId && fazendaId) onConsultar(produtoId, fazendaId);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cotação atual</CardTitle>
        <CardDescription>
          Preço vigente de um produto na temporada atual da fazenda escolhida
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={enviar}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="cotacao-produto">Produto</Label>
            <Select value={produtoId} onValueChange={setProdutoEscolhido}>
              <SelectTrigger id="cotacao-produto" className="w-full">
                <SelectValue placeholder="Selecione um produto" />
              </SelectTrigger>
              <SelectContent>
                {produtos.map((opcao) => (
                  <SelectItem key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="cotacao-fazenda">Fazenda</Label>
            <Select value={fazendaId} onValueChange={setFazendaEscolhida}>
              <SelectTrigger id="cotacao-fazenda" className="w-full">
                <SelectValue placeholder="Selecione uma fazenda" />
              </SelectTrigger>
              <SelectContent>
                {fazendas.map((opcao) => (
                  <SelectItem key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={consultando || !produtoId || !fazendaId}>
            {consultando ? "Consultando..." : "Consultar"}
          </Button>
        </form>

        {erro && (
          <p
            role="alert"
            className="mt-3 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {erro}
          </p>
        )}

        {resultado && !erro && (
          <p className="mt-4 text-sm" data-testid="resultado-cotacao">
            Preço atual:{" "}
            <span className="text-lg font-semibold">
              <MoneyText valor={resultado.precoAtual} anterior={precosBase[resultado.produtoId]} />
            </span>{" "}
            · vendido na temporada {resultado.temporada}:{" "}
            {formatarQuantidade(resultado.quantidadeVendida)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
