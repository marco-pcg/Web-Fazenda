import { Check, ChevronRight, FastForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  etapasTemporada,
  permiteAvanco,
  type StatusTemporada,
} from "@/data/temporadas/temporada";

type TemporadaStepperProps = {
  status: StatusTemporada;
  avancando?: boolean;
  onAvancar?: () => void;
};

export function TemporadaStepper({ status, avancando = false, onAvancar }: TemporadaStepperProps) {
  const atual = etapasTemporada.findIndex((etapa) => etapa.status === status);
  const mostrarBotao = !!onAvancar && permiteAvanco(status);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ol aria-label="Ciclo da temporada" className="flex flex-wrap items-center gap-1 text-xs">
        {etapasTemporada.map((etapa, indice) => {
          const feita = indice < atual || status === "ENCERRADA";
          const ehAtual = indice === atual;
          return (
            <li
              key={etapa.status}
              aria-current={ehAtual ? "step" : undefined}
              className="flex items-center gap-1"
            >
              <span
                className={cn(
                  "flex items-center gap-1 rounded-full border px-2 py-0.5",
                  ehAtual && "border-primary bg-primary text-primary-foreground font-medium",
                  feita && !ehAtual && "text-muted-foreground",
                )}
              >
                {feita && !ehAtual && <Check className="size-3" aria-hidden="true" />}
                {etapa.rotulo}
              </span>
              {indice < etapasTemporada.length - 1 && (
                <ChevronRight className="size-3 text-muted-foreground" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
      {mostrarBotao && (
        <Button size="sm" variant="outline" disabled={avancando} onClick={onAvancar}>
          <FastForward aria-hidden="true" />
          {avancando ? "Avançando..." : "Avançar"}
        </Button>
      )}
    </div>
  );
}
