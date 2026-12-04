import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "./EmptyState";
import type { ItemMenu } from "@/routes/menu";

type CardsAtalhoProps = {
  itens: ItemMenu[];
};

export function CardsAtalho({ itens }: CardsAtalhoProps) {
  if (itens.length === 0) {
    return (
      <EmptyState
        titulo="Nenhum atalho disponível"
        descricao="Seu perfil ainda não tem acesso a nenhuma tela."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {itens.map((item) => {
        const Icone = item.icone;
        return (
          <Link key={item.href} href={item.href}>
            <Card className="h-full transition-colors hover:bg-accent">
              <CardHeader>
                <Icone className="size-6" aria-hidden="true" />
                <CardTitle>{item.titulo}</CardTitle>
                <CardDescription>{item.grupo}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
