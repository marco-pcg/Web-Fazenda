"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyText } from "@/components/shared/MoneyText";
import { calcularPreco, type CotacaoProduto } from "@/data/cotacoes/cotacao";
import { arredondarCentavos, casasDecimais, formatarQuantidade } from "@/data/moeda";

type SimuladorOfertaProps = {
  cotacao: CotacaoProduto;
  saldo: number;
  criando?: boolean;
  erroApi?: string | null;
  onMudarQuantidade: (quantidade: number) => void;
  onCriarOferta: (quantidade: number) => Promise<boolean> | boolean;
};

function validarQuantidade(texto: string, saldo: number) {
  if (texto.trim() === "") return "Informe a quantidade";
  const quantidade = Number(texto);
  if (Number.isNaN(quantidade) || quantidade < 0.0001) return "A quantidade mínima é 0,0001";
  if (casasDecimais(texto) > 4) return "Use no máximo 4 casas decimais";
  if (quantidade > saldo) return `Quantidade acima do saldo em estoque (${formatarQuantidade(saldo)})`;
  return "";
}

export function SimuladorOferta({
  cotacao,
  saldo,
  criando = false,
  erroApi,
  onMudarQuantidade,
  onCriarOferta,
}: SimuladorOfertaProps) {
  const id = useId();
  const [texto, setTexto] = useState("");
  const [tentou, setTentou] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const erro = validarQuantidade(texto, saldo);
  const quantidade = erro ? 0 : Number(texto);

  const recebe = arredondarCentavos(quantidade * cotacao.precoAtual);
  const precoDepois = calcularPreco(
    cotacao.precoBase,
    cotacao.sensibilidade,
    cotacao.quantidadeVendida + quantidade,
  );

  function mudarTexto(novo: string) {
    setTexto(novo);
    setTentou(false);
    setFalhou(false);
    const numero = Number(novo);
    onMudarQuantidade(novo.trim() === "" || Number.isNaN(numero) ? 0 : numero);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setTentou(true);
    if (erro) return;
    if (await onCriarOferta(quantidade)) {
      setTexto("");
      setTentou(false);
      onMudarQuantidade(0);
    } else {
      setFalhou(true);
    }
  }

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-3 border-t pt-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id}>Quantidade a vender ({cotacao.unidade})</Label>
        <Input
          id={id}
          type="number"
          step="any"
          value={texto}
          aria-invalid={tentou && !!erro}
          onChange={(evento) => mudarTexto(evento.target.value)}
        />
        {(tentou || texto !== "") && erro && (
          <p className="text-sm text-destructive">{erro}</p>
        )}
      </div>

      {!erro && (
        <dl className="grid grid-cols-2 gap-1 rounded-md border bg-muted/40 p-3 text-sm">
          <dt className="text-muted-foreground">Você recebe (estimado)</dt>
          <dd data-testid="valor-recebido" className="text-right font-medium">
            <MoneyText valor={recebe} />
          </dd>
          <dt className="text-muted-foreground">Preço depois da venda</dt>
          <dd data-testid="preco-depois" className="text-right font-medium">
            <MoneyText valor={precoDepois} anterior={cotacao.precoAtual} />
          </dd>
        </dl>
      )}

      {falhou && erroApi && (
        <p
          role="alert"
          className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {erroApi}
        </p>
      )}

      <Button type="submit" disabled={criando}>
        {criando ? "Criando..." : "Criar oferta"}
      </Button>
    </form>
  );
}
