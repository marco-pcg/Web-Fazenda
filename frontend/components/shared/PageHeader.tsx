import type { ReactNode } from "react";

type PageHeaderProps = {
  titulo: string;
  descricao?: string;
  acoes?: ReactNode;
};

export function PageHeader({ titulo, descricao, acoes }: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold">{titulo}</h1>
        {descricao && <p className="text-muted-foreground">{descricao}</p>}
      </div>
      {acoes}
    </div>
  );
}
