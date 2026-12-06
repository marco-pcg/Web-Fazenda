import { PageHeader } from "@/components/shared/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import type { useColheita } from "@/hooks/useColheita";
export function DetalheColheita({
  consulta,
}: {
  consulta: ReturnType<typeof useColheita>;
}) {
  if (consulta.erro)
    return (
      <ErrorState
        mensagem={consulta.erro}
        onTentarNovamente={consulta.recarregar}
      />
    );
  const c = consulta.colheita;
  if (!c) return <LoadingState />;
  return (
    <>
      <PageHeader titulo="Detalhe da colheita" />
      <dl className="grid gap-3 rounded border p-4 sm:grid-cols-2">
        {Object.entries({
          Cultura: c.cultura_nome,
          Talhão: c.talhao_codigo,
          Temporada: c.temporada,
          Data: c.data_colheita.slice(0, 10),
          "Quantidade plantada": c.quantidade_plantada,
          "Quantidade colhida": c.quantidade_colhida,
          "Perda (%)": c.perda_percentual,
          "Valor estimado": `R$ ${c.valor_estimado.toFixed(2)}`,
          Antecipada: c.antecipada ? "Sim" : "Não",
        }).map(([chave, valor]) => (
          <div key={chave}>
            <dt className="text-muted-foreground">{chave}</dt>
            <dd>{valor ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
