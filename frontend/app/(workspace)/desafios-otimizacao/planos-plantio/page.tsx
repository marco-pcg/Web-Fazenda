import { PageHeader } from "@/components/shared/page-header";
import { PlanDirectory } from "@/features/planos-plantio/components/plan-directory";
export default function PlansPage() {
  return (
    <>
      <PageHeader
        title="Planos de plantio"
        description="Gere recomendações por talhão ou consulte um plano salvo."
      />
      <PlanDirectory />
    </>
  );
}
