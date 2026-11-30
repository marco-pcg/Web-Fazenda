"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EndpointForm } from "@/components/resources/endpoint-form";
import { parsePlano, PLANOS_PATH } from "../types";

export function CreatePlanForm({ talhaoId }: { talhaoId: string }) {
  const router = useRouter();
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        A recomendação considera estação, área, água e rotação. Gerar um plano
        não cria um plantio nem reserva água.
      </p>
      <EndpointForm
        fields={[]}
        submitLabel="Gerar recomendação"
        onSubmit={async () => {
          let response: Response;
          try {
            response = await fetch(
              `/api/planos-plantio/talhoes/${encodeURIComponent(talhaoId)}`,
              { method: "POST", credentials: "same-origin", cache: "no-store" },
            );
          } catch {
            throw new Error("Não foi possível conectar. Tente novamente.");
          }
          const body = await response.json().catch(() => null);
          if (!response.ok)
            throw new Error(
              typeof body?.message === "string"
                ? body.message
                : "Não foi possível gerar o plano.",
            );
          const plan = parsePlano(body);
          if (!plan) throw new Error("Não foi possível ler o plano gerado.");
          router.replace(`${PLANOS_PATH}/${plan.id}`);
          router.refresh();
        }}
      />
      <p className="text-sm text-muted-foreground">
        A consulta aos seus dados usa sua conta.{" "}
        <Link href="/auth/login" className="underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
