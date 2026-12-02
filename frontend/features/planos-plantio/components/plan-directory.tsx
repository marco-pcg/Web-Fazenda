"use client";
import { useRouter } from "next/navigation";
import { EndpointForm } from "@/components/resources/endpoint-form";
import { PLANOS_PATH } from "../types";

export function PlanDirectory() {
  const router = useRouter();
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Gerar um plano</h2>
        <EndpointForm
          fields={[
            {
              name: "talhaoId",
              label: "ID do talhão",
              kind: "text",
              required: true,
              format: "uuid",
            },
          ]}
          submitLabel="Continuar"
          onSubmit={(values) =>
            router.push(
              `${PLANOS_PATH}/talhoes/${encodeURIComponent(String(values.talhaoId))}`,
            )
          }
        />
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Consultar um plano salvo</h2>
        <EndpointForm
          fields={[
            {
              name: "id",
              label: "ID do plano",
              kind: "text",
              required: true,
              format: "uuid",
            },
          ]}
          submitLabel="Consultar"
          onSubmit={(values) =>
            router.push(
              `${PLANOS_PATH}/${encodeURIComponent(String(values.id))}`,
            )
          }
        />
      </section>
    </div>
  );
}
