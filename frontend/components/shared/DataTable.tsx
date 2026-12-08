"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { Pagination } from "./Pagination";
import { SearchInput } from "./SearchInput";

export type Coluna<T> = {
  chave: string;
  titulo: string;
  render?: (item: T) => ReactNode;
  ordenavel?: boolean;
};

type Ordem = {
  chave: string;
  direcao: "asc" | "desc";
};

type DataTableProps<T extends { id: string }> = {
  colunas: Coluna<T>[];
  itens: T[];
  carregando: boolean;
  erro?: string | null;
  onTentarNovamente?: () => void;
  total: number;
  pagina: number;
  limite: number;
  totalPaginas?: number;
  onMudarPagina: (pagina: number) => void;
  onMudarLimite: (limite: number) => void;
  busca?: string;
  onBuscar?: (texto: string) => void;
  placeholderBusca?: string;
  filtros?: ReactNode;
  acoesTopo?: ReactNode;
  onVer?: (item: T) => void;
  onEditar?: (item: T) => void;
  onExcluir?: (item: T) => void;
  textoExcluir?: string;
  podeExcluir?: (item: T) => boolean;
};

function lerValor<T>(item: T, chave: string) {
  return (item as Record<string, unknown>)[chave];
}

function ordenarItens<T>(itens: T[], ordem: Ordem | null) {
  if (!ordem) return itens;
  return [...itens].sort((a, b) => {
    const valorA = lerValor(a, ordem.chave);
    const valorB = lerValor(b, ordem.chave);
    const resultado =
      typeof valorA === "number" && typeof valorB === "number"
        ? valorA - valorB
        : String(valorA ?? "").localeCompare(String(valorB ?? ""), "pt-BR");
    return ordem.direcao === "asc" ? resultado : -resultado;
  });
}

export function DataTable<T extends { id: string }>({
  colunas,
  itens,
  carregando,
  erro,
  onTentarNovamente,
  total,
  pagina,
  limite,
  totalPaginas,
  onMudarPagina,
  onMudarLimite,
  busca = "",
  onBuscar,
  placeholderBusca,
  filtros,
  acoesTopo,
  onVer,
  onEditar,
  onExcluir,
  textoExcluir = "Excluir",
  podeExcluir,
}: DataTableProps<T>) {
  const [ordem, setOrdem] = useState<Ordem | null>(null);
  const temAcoes = !!(onVer || onEditar || onExcluir);
  const paginas = totalPaginas ?? Math.max(1, Math.ceil(total / limite));
  const itensOrdenados = ordenarItens(itens, ordem);

  function alternarOrdem(chave: string) {
    if (ordem?.chave !== chave) {
      setOrdem({ chave, direcao: "asc" });
    } else if (ordem.direcao === "asc") {
      setOrdem({ chave, direcao: "desc" });
    } else {
      setOrdem(null);
    }
  }

  function iconeOrdem(chave: string) {
    if (ordem?.chave !== chave) return <ArrowUpDown aria-hidden="true" />;
    if (ordem.direcao === "asc") return <ArrowUp aria-hidden="true" />;
    return <ArrowDown aria-hidden="true" />;
  }

  function renderizarConteudo() {
    if (carregando) return <LoadingState linhas={Math.min(limite, 5)} />;
    if (erro) {
      return <ErrorState mensagem={erro} onTentarNovamente={onTentarNovamente} />;
    }
    if (itens.length === 0) return <EmptyState />;

    return (
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-card">
          <TableRow>
            {colunas.map((coluna) => (
              <TableHead key={coluna.chave}>
                {coluna.ordenavel ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3"
                    onClick={() => alternarOrdem(coluna.chave)}
                  >
                    {coluna.titulo}
                    {iconeOrdem(coluna.chave)}
                  </Button>
                ) : (
                  coluna.titulo
                )}
              </TableHead>
            ))}
            {temAcoes && <TableHead className="text-right">Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {itensOrdenados.map((item) => (
            <TableRow key={item.id}>
              {colunas.map((coluna) => (
                <TableCell key={coluna.chave}>
                  {coluna.render
                    ? coluna.render(item)
                    : String(lerValor(item, coluna.chave) ?? "-")}
                </TableCell>
              ))}
              {temAcoes && (
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {onVer && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Ver"
                        title="Ver"
                        onClick={() => onVer(item)}
                      >
                        <Eye aria-hidden="true" />
                      </Button>
                    )}
                    {onEditar && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Editar"
                        title="Editar"
                        onClick={() => onEditar(item)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                    )}
                    {onExcluir && (podeExcluir?.(item) ?? true) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={textoExcluir}
                        title={textoExcluir}
                        onClick={() => onExcluir(item)}
                      >
                        <Trash2 className="text-destructive" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <div className="flex min-h-64 flex-1 flex-col rounded-lg border bg-card">
      {(onBuscar || acoesTopo || filtros) && (
        <div className="flex shrink-0 flex-col gap-4 border-b p-4">
          {(onBuscar || acoesTopo) && (
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              {onBuscar && (
                <SearchInput
                  valor={busca}
                  onBuscar={onBuscar}
                  placeholder={placeholderBusca}
                />
              )}
              {acoesTopo}
            </div>
          )}
          {filtros}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-auto [&_[data-slot=table-container]]:overflow-visible">
        {renderizarConteudo()}
      </div>

      {!erro && total > 0 && (
        <div className="shrink-0">
          <Pagination
            pagina={pagina}
            totalPaginas={paginas}
            total={total}
            limite={limite}
            onMudarPagina={onMudarPagina}
            onMudarLimite={onMudarLimite}
          />
        </div>
      )}
    </div>
  );
}
