import type { ReactNode } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyText } from "@/components/shared/MoneyText";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { statusOrdem, tipoOrdem } from "@/components/mercado/statusMercado";
import { formatarQuantidade } from "@/data/moeda";
import type { Ordem } from "@/data/ordens/ordem";
import { formatarDataHora } from "@/data/rotulos";

type DetalheOrdemProps = {
  ordem: Ordem;
  nomeProduto: string;
  nomeFazenda: string;
  acoes?: ReactNode;
};

function Linha({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{rotulo}</dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}

export function DetalheOrdem({ ordem, nomeProduto, nomeFazenda, acoes }: DetalheOrdemProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>
            {ordem.tipo === "VENDA" ? "Venda" : "Compra"} de {nomeProduto}
          </CardTitle>
          <CardDescription>Ordem {ordem.id}</CardDescription>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={ordem.tipo} mapa={tipoOrdem} />
          <StatusBadge status={ordem.status} mapa={statusOrdem} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Linha rotulo="Modalidade">{ordem.modalidade === "AVULSA" ? "Avulsa" : "Conjunta"}</Linha>
          <Linha rotulo="Fazenda">{nomeFazenda}</Linha>
          <Linha rotulo="Temporada">{ordem.temporada ?? "-"}</Linha>
          <Linha rotulo="Quantidade">{formatarQuantidade(ordem.quantidade)}</Linha>
          <Linha rotulo="Preço unitário">
            {ordem.precoUnitario === null ? "-" : <MoneyText valor={ordem.precoUnitario} />}
          </Linha>
          <Linha rotulo="Valor total">
            {ordem.valorTotal === null ? "-" : <MoneyText valor={ordem.valorTotal} />}
          </Linha>
          <Linha rotulo="Criada em">{formatarDataHora(ordem.criadoEm)}</Linha>
          {ordem.vendaConjuntaId && (
            <Linha rotulo="Venda conjunta">
              <Link className="underline" href={`/vendas-conjuntas/${ordem.vendaConjuntaId}`}>
                Ver venda conjunta
              </Link>
            </Linha>
          )}
        </dl>
        {acoes}
      </CardContent>
    </Card>
  );
}
