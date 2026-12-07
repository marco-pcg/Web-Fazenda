import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  titulo: string;
  descricao: string;
  total: number | null;
  href: string;
  icone: LucideIcon;
};

export function ResumoAcessoCard({
  titulo,
  descricao,
  total,
  href,
  icone: Icone,
}: Props) {
  return (
    <Link href={href} className="block transition-transform hover:-translate-y-0.5">
      <Card className="h-full hover:border-primary/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base">{titulo}</CardTitle>
          <Icone className="size-5 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{total ?? "-"}</p>
          <CardDescription className="mt-1">{descricao}</CardDescription>
        </CardContent>
      </Card>
    </Link>
  );
}
