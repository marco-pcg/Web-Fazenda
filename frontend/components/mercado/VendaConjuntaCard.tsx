"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyText } from "@/components/shared/MoneyText";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { statusVendaConjunta } from "@/components/mercado/statusMercado";
import { calcularDistribuicao, TAXA_COOPERATIVA } from "@/data/cooperativa/distribuicao";
import type { VendaConjuntaDetalhe } from "@/data/cooperativa/vendaConjunta";
import { arredondarCentavos, formatarQuantidade } from "@/data/moeda";
import type { Ordem } from "@/data/ordens/ordem";
import { rotuloDe } from "@/data/rotulos";

type VendaConjuntaCardProps = {
  venda: VendaConjuntaDetalhe;
  nomeProduto: string;
  unidade?: string;
  nomesFazendas: Record<string, string>;
  precoUnitario?: number | null;
  usuarioId: string;
  perfil: string;
  podeParticipar?: boolean;
  podeDistribuir?: boolean;
  podeComprar?: boolean;
  enviando?: boolean;
  onContribuir: () => void;
  onAlterar: (contribuicao: Ordem) => void;
  onRetirar: (contribuicao: Ordem) => void;
  onDistribuir: () => void;
  onComprar: () => void;
};

export function VendaConjuntaCard({
  venda,
  nomeProduto,
  unidade = "",
  nomesFazendas,
  precoUnitario,
  usuarioId,
  perfil,
  podeParticipar = false,
  podeDistribuir = false,
  podeComprar = false,
  enviando = false,
  onContribuir,
  onAlterar,
  onRetirar,
  onDistribuir,
  onComprar,
}: VendaConjuntaCardProps) {
  const aberta = venda.status === "ABERTA";
  const contribuicoes = venda.contribuicoes;
  const total = contribuicoes.reduce((soma, item) => soma + item.quantidade, 0);

  const estimado = venda.valorBruto === null;
  const valorBruto =
    venda.valorBruto ??
    (precoUnitario != null ? arredondarCentavos(total * precoUnitario) : null);
  const distribuicao =
    valorBruto !== null
      ? calcularDistribuicao(
          valorBruto,
          contribuicoes.map((item) => ({ id: item.id, quantidade: item.quantidade })),
        )
      : null;
  const taxa = venda.taxa ?? (distribuicao ? distribuicao.taxaCentavos / 100 : null);
  const liquido = venda.valorLiquido ?? (distribuicao ? distribuicao.liquidoCentavos / 100 : null);

  const jaContribuiu = contribuicoes.some(
    (item) => item.usuarioId === usuarioId && item.status === "ABERTA",
  );
  const mostrarContribuir = aberta && perfil === "aluno" && podeParticipar && !jaContribuiu;
  const mostrarDistribuir =
    venda.status === "AGUARDANDO_DISTRIBUICAO" &&
    podeDistribuir &&
    (perfil === "admin" || venda.criadorId === usuarioId);
  const mostrarComprar = aberta && perfil === "comprador" && podeComprar;

  return (
    <Card className="min-h-0 flex-1 overflow-hidden">
      <CardHeader className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{nomeProduto}</CardTitle>
          <CardDescription>Temporada {venda.temporada}</CardDescription>
        </div>
        <StatusBadge status={venda.status} mapa={statusVendaConjunta} />
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <section aria-label="Contribuições" className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">
              Contribuições ({contribuicoes.length}) — total {formatarQuantidade(total)} {unidade}
            </h3>
            {contribuicoes.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhuma contribuição ativa.</p>
            )}
            <ul className="flex flex-col gap-4">
              {contribuicoes.map((contribuicao) => {
                const percentual = total > 0 ? Math.round((contribuicao.quantidade / total) * 100) : 0;
                const nome = rotuloDe(nomesFazendas, contribuicao.fazendaId, "Fazenda");
                const parcela = distribuicao?.parcelas.find((item) => item.id === contribuicao.id);
                const minha = contribuicao.usuarioId === usuarioId;
                const ehAluno = perfil === "aluno" && podeParticipar;
                const podeEditar = aberta && minha && ehAluno && contribuicao.status === "ABERTA";
                return (
                  <li key={contribuicao.id} className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-medium">
                        {nome}
                        {minha && " (você)"}
                      </span>
                      <span className="text-muted-foreground">
                        {formatarQuantidade(contribuicao.quantidade)} {unidade} · {percentual}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`Contribuição de ${nome}`}
                      aria-valuenow={percentual}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-2 overflow-hidden rounded bg-muted"
                    >
                      <div className="h-full bg-green-500" style={{ width: `${percentual}%` }} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">
                        {parcela ? (
                          <>
                            Líquido da fazenda:{" "}
                            <span data-testid={`liquido-${contribuicao.id}`}>
                              <MoneyText valor={parcela.centavos / 100} />
                            </span>
                          </>
                        ) : (
                          "Valor definido na compra"
                        )}
                      </span>
                      {podeEditar && (
                        <span className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Alterar contribuição de ${nome}`}
                            title="Alterar"
                            disabled={enviando}
                            onClick={() => onAlterar(contribuicao)}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Retirar contribuição de ${nome}`}
                            title="Retirar"
                            disabled={enviando}
                            onClick={() => onRetirar(contribuicao)}
                          >
                            <Trash2 className="text-destructive" aria-hidden="true" />
                          </Button>
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="flex shrink-0 flex-col gap-4">
          {(mostrarContribuir || mostrarDistribuir || mostrarComprar) && (
            <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:justify-end">
              {mostrarContribuir && (
                <Button onClick={onContribuir} disabled={enviando}>
                  Contribuir
                </Button>
              )}
              {mostrarDistribuir && (
                <Button onClick={onDistribuir} disabled={enviando}>
                  Distribuir
                </Button>
              )}
              {mostrarComprar && (
                <Button onClick={onComprar} disabled={enviando || !venda.compravel}>
                  Comprar lote
                </Button>
              )}
              {mostrarComprar && !venda.compravel && (
                <p className="text-sm text-muted-foreground">
                  A compra exige contribuições de pelo menos 2 fazendas.
                </p>
              )}
            </div>
          )}

          <dl className="grid grid-cols-2 gap-2 border-t pt-4 text-sm">
            <dt className="text-muted-foreground">
              Valor bruto{estimado && valorBruto !== null ? " (estimado)" : ""}
            </dt>
            <dd data-testid="valor-bruto" className="text-right font-medium">
              {valorBruto !== null ? <MoneyText valor={valorBruto} /> : "-"}
            </dd>
            <dt className="text-muted-foreground">
              Taxa da cooperativa ({Math.round(TAXA_COOPERATIVA * 100)}%)
            </dt>
            <dd data-testid="taxa" className="text-right font-medium">
              {taxa !== null ? <MoneyText valor={taxa} /> : "-"}
            </dd>
            <dt className="text-muted-foreground">Valor líquido</dt>
            <dd data-testid="valor-liquido" className="text-right font-medium">
              {liquido !== null ? <MoneyText valor={liquido} /> : "-"}
            </dd>
          </dl>
        </div>
      </CardContent>
    </Card>
  );
}
