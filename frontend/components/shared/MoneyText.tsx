import { ArrowDown, ArrowUp } from "lucide-react";
import { formatarMoeda } from "@/data/moeda";
import { cn } from "@/lib/utils";

type MoneyTextProps = {
  valor: number;
  anterior?: number;
  className?: string;
};

export function MoneyText({ valor, anterior, className }: MoneyTextProps) {
  const subiu = anterior !== undefined && valor > anterior;
  const caiu = anterior !== undefined && valor < anterior;

  return (
    <span
      data-variacao={subiu ? "alta" : caiu ? "queda" : "estavel"}
      className={cn(
        "inline-flex items-center gap-1 tabular-nums",
        subiu && "text-green-600 dark:text-green-400",
        caiu && "text-destructive",
        className,
      )}
    >
      {formatarMoeda(valor)}
      {subiu && <ArrowUp className="size-3.5" aria-hidden="true" />}
      {caiu && <ArrowDown className="size-3.5" aria-hidden="true" />}
      {anterior !== undefined && (subiu || caiu) && (
        <span className="sr-only">
          {subiu ? "subiu" : "caiu"} em relação a {formatarMoeda(anterior)}
        </span>
      )}
    </span>
  );
}
