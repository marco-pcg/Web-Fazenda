import { notFound } from "next/navigation";
import { PlanDetails } from "@/features/planos-plantio/components/plan-details";
import { PlanError } from "@/features/planos-plantio/components/plan-error";
import { requestPlano } from "@/features/planos-plantio/server";
import { isUUID } from "@/features/planos-plantio/types";
import { AuthError } from "@/lib/auth/server";
export default async function PlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUUID(id)) notFound();
  const result = await requestPlano("read", id)
    .then((plan) => ({ plan }))
    .catch((error: unknown) => ({ error }));
  if ("error" in result) {
    const error = result.error;
    return (
      <PlanError
        status={error instanceof AuthError ? error.status : 500}
        message={
          error instanceof AuthError
            ? error.message
            : "Não foi possível carregar o plano."
        }
      />
    );
  }
  return <PlanDetails plan={result.plan} />;
}
