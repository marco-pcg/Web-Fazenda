import { Wheat } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge, type MapaStatus } from "@/components/shared/StatusBadge";
import { calcularPreviaAlimentacao, type Rebanho } from "@/data/rebanhos/rebanho";

export const statusSaude: MapaStatus = {
  SAUDAVEL: { texto: "Saudável", variante: "default" },
  SUBNUTRIDO: { texto: "Subnutrido", variante: "destructive" },
};

type RebanhoCardProps = {
  rebanho: Rebanho;
  especie?: { nome: string; consumoRacao: number; produto: string };
  fazenda?: string;
  estoqueRacao?: number | null;
  erro?: string;
  alimentando?: boolean;
  onAlimentar?: () => void;
};

function formatarNumero(valor: number) {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function RebanhoCard({
  rebanho,
  especie,
  fazenda,
  estoqueRacao,
  erro,
  alimentando = false,
  onAlimentar,
}: RebanhoCardProps) {
  const temEstoque = typeof estoqueRacao === "number";
  const previa =
    especie && temEstoque
      ? calcularPreviaAlimentacao(rebanho.quantidade, especie.consumoRacao, estoqueRacao)
      : null;
  const necessaria = especie ? rebanho.quantidade * especie.consumoRacao : null;
  const percentual = previa ? Math.round(previa.proporcao * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{especie?.nome ?? "Espécie desconhecida"}</CardTitle>
        <CardDescription>{fazenda ?? "Fazenda"}</CardDescription>
        <CardAction>
          <StatusBadge status={rebanho.saude} mapa={statusSaude} />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 text-sm">
        <p>
          <span className="text-2xl font-semibold">{rebanho.quantidade}</span> animais
          {especie && <span className="text-muted-foreground"> · produzem {especie.produto}</span>}
        </p>

        <section aria-label="Prévia da alimentação" className="flex flex-col gap-2 rounded-md border p-3">
          <h3 className="font-medium">Prévia da alimentação</h3>
          {necessaria !== null && <p>Ração necessária: {formatarNumero(necessaria)}</p>}
          {previa ? (
            <>
              <p>
                Ração fornecida: {formatarNumero(previa.fornecida)} (estoque:{" "}
                {formatarNumero(estoqueRacao as number)})
              </p>
              <p>Proporção atendida: {percentual}%</p>
              <div
                role="progressbar"
                aria-label="Proporção atendida"
                aria-valuenow={percentual}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 overflow-hidden rounded bg-muted"
              >
                <div
                  className={previa.proporcao < 1 ? "h-full bg-destructive" : "h-full bg-green-500"}
                  style={{ width: `${percentual}%` }}
                />
              </div>
              {previa.proporcao < 1 && (
                <p className="text-destructive">Falta ração: o rebanho ficará subnutrido.</p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">
              {especie ? "Estoque de ração indisponível." : "Consumo da espécie indisponível."}
            </p>
          )}
        </section>

        {rebanho.ultimaAlimentacao && (
          <p className="text-muted-foreground">
            Última alimentação: {new Date(rebanho.ultimaAlimentacao).toLocaleString("pt-BR")}
          </p>
        )}

        {erro && (
          <p role="alert" className="text-destructive">
            {erro}
          </p>
        )}
      </CardContent>

      {onAlimentar && (
        <CardFooter>
          <Button className="w-full" disabled={alimentando} onClick={onAlimentar}>
            <Wheat aria-hidden="true" />
            {alimentando ? "Alimentando..." : "Alimentar"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
