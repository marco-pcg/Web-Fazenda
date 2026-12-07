import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";

type ListaRebanhosProps = {
  carregando: boolean;
  erro?: string | null;
  quantidade: number;
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
  busca: string;
  filtros: ReactNode;
  children: ReactNode;
  onBuscar: (texto: string) => void;
  onTentarNovamente: () => void;
  onMudarPagina: (pagina: number) => void;
  onMudarLimite: (limite: number) => void;
};

export function ListaRebanhos({
  carregando,
  erro,
  quantidade,
  total,
  pagina,
  limite,
  totalPaginas,
  busca,
  filtros,
  children,
  onBuscar,
  onTentarNovamente,
  onMudarPagina,
  onMudarLimite,
}: ListaRebanhosProps) {
  function renderizarConteudo() {
    if (carregando) return <LoadingState linhas={3} />;
    if (erro) return <ErrorState mensagem={erro} onTentarNovamente={onTentarNovamente} />;
    if (quantidade === 0) return <EmptyState titulo="Nenhum rebanho encontrado" />;
    return <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;
  }

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex flex-col gap-4 border-b p-4">
        <SearchInput valor={busca} onBuscar={onBuscar} placeholder="Buscar pela espécie" />
        {filtros}
      </div>
      {renderizarConteudo()}
      {!erro && total > 0 && (
        <Pagination
          pagina={pagina}
          totalPaginas={totalPaginas}
          total={total}
          limite={limite}
          onMudarPagina={onMudarPagina}
          onMudarLimite={onMudarLimite}
        />
      )}
    </div>
  );
}
