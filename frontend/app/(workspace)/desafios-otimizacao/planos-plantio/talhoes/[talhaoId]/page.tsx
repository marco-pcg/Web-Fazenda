import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CreatePlanForm } from "@/features/planos-plantio/components/create-plan-form";
import { isUUID } from "@/features/planos-plantio/types";
export default async function CreatePlanPage({
  params,
}: {
  params: Promise<{ talhaoId: string }>;
}) {
  const { talhaoId } = await params;
  if (!isUUID(talhaoId)) notFound();
  return (
    <>
      <PageHeader
        title="Gerar plano de plantio"
        description={`Talhão: ${talhaoId}`}
      />
      <CreatePlanForm talhaoId={talhaoId} />
    </>
  );
}
