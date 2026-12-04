import { Skeleton } from "@/components/ui/skeleton";

type LoadingStateProps = {
  linhas?: number;
  texto?: string;
};

export function LoadingState({
  linhas = 5,
  texto = "Carregando...",
}: LoadingStateProps) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-3 p-4">
      <span className="sr-only">{texto}</span>
      {Array.from({ length: linhas }).map((_, indice) => (
        <Skeleton key={indice} className="h-8 w-full" />
      ))}
    </div>
  );
}
