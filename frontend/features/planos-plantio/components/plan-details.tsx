import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { type PlanoPlantio, PLANOS_PATH } from "../types";

export function PlanDetails({ plan }: { plan: PlanoPlantio }) {
  const r = plan.recomendacao;
  const fields = [
    ["ID do plano", plan.id],
    ["ID do talhão", plan.talhaoId],
    ["Temporada", plan.temporada],
    ["Estação", plan.estacao],
    ["Cultura recomendada", r.culturaNome],
    ["Quantidade", r.quantidade],
    ["Área utilizada", r.areaUsada],
    ["Água utilizada", r.aguaUsada],
    [
      "Valor estimado",
      r.valorEstimado.toLocaleString("pt-BR", { maximumFractionDigits: 2 }),
    ],
    ["Penalidade de rotação", r.penalidadeRotacao ? "Sim" : "Não"],
    [
      "Criado em",
      new Date(plan.criadoEm).toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
      }),
    ],
  ];
  return (
    <section className="space-y-6">
      <PageHeader
        title="Plano de plantio"
        description="Recomendação salva no momento do cálculo. Mudanças posteriores não alteram este plano."
      />
      <dl className="grid gap-4 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label} className="space-y-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <Link className="text-sm underline" href={PLANOS_PATH}>
        Voltar aos planos
      </Link>
    </section>
  );
}
