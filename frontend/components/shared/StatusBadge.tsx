import { Badge } from "@/components/ui/badge";

export type VarianteStatus = "default" | "secondary" | "destructive" | "outline";

export type MapaStatus = Record<
  string,
  { texto: string; variante: VarianteStatus }
>;

type StatusBadgeProps = {
  status: string | boolean;
  mapa: MapaStatus;
};

export function StatusBadge({ status, mapa }: StatusBadgeProps) {
  const chave = String(status);
  const item = mapa[chave] ?? { texto: chave, variante: "outline" };
  return <Badge variant={item.variante}>{item.texto}</Badge>;
}
