import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

type EmptyStateProps = {
  titulo?: string;
  descricao?: string;
  acao?: ReactNode;
};

export function EmptyState({
  titulo = "Nenhum registro encontrado",
  descricao,
  acao,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 p-10 text-center">
      <Inbox className="size-10 text-muted-foreground" aria-hidden="true" />
      <p className="font-medium">{titulo}</p>
      {descricao && (
        <p className="text-sm text-muted-foreground">{descricao}</p>
      )}
      {acao}
    </div>
  );
}
