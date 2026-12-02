export const PLANOS_PATH = "/desafios-otimizacao/planos-plantio";
export const isUUID = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export type PlanoPlantio = {
  id: string;
  talhaoId: string;
  temporada: number;
  estacao: string;
  criadoEm: string;
  recomendacao: {
    culturaId: string;
    culturaNome: string;
    quantidade: number;
    areaUsada: number;
    aguaUsada: number;
    valorEstimado: number;
    penalidadeRotacao: boolean;
  };
};
export function parsePlano(value: unknown): PlanoPlantio | null {
  if (!value || typeof value !== "object") return null;
  const plan = value as Record<string, unknown>;
  if (
    typeof plan.id !== "string" ||
    !isUUID(plan.id) ||
    typeof plan.talhaoId !== "string" ||
    !isUUID(plan.talhaoId) ||
    typeof plan.estacao !== "string" ||
    typeof plan.criadoEm !== "string" ||
    !Number.isFinite(Date.parse(plan.criadoEm)) ||
    typeof plan.temporada !== "number" ||
    !Number.isInteger(plan.temporada)
  )
    return null;
  if (!plan.recomendacao || typeof plan.recomendacao !== "object") return null;
  const r = plan.recomendacao as Record<string, unknown>;
  if (
    typeof r.culturaId !== "string" ||
    !isUUID(r.culturaId) ||
    typeof r.culturaNome !== "string" ||
    typeof r.penalidadeRotacao !== "boolean"
  )
    return null;
  if (
    ![r.quantidade, r.areaUsada, r.aguaUsada, r.valorEstimado].every(
      (n) => typeof n === "number" && Number.isFinite(n),
    )
  )
    return null;
  return {
    id: plan.id,
    talhaoId: plan.talhaoId,
    temporada: plan.temporada,
    estacao: plan.estacao,
    criadoEm: plan.criadoEm,
    recomendacao: {
      culturaId: r.culturaId,
      culturaNome: r.culturaNome,
      quantidade: r.quantidade as number,
      areaUsada: r.areaUsada as number,
      aguaUsada: r.aguaUsada as number,
      valorEstimado: r.valorEstimado as number,
      penalidadeRotacao: r.penalidadeRotacao,
    },
  };
}
