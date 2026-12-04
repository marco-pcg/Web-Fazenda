import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const opcoesLimite = [10, 20, 50];

type PaginationProps = {
  pagina: number;
  totalPaginas: number;
  total: number;
  limite: number;
  onMudarPagina: (pagina: number) => void;
  onMudarLimite: (limite: number) => void;
};

export function Pagination({
  pagina,
  totalPaginas,
  total,
  limite,
  onMudarPagina,
  onMudarLimite,
}: PaginationProps) {
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t p-4 sm:flex-row">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Por página</span>
        <Select
          value={String(limite)}
          onValueChange={(valor) => onMudarLimite(Number(valor))}
        >
          <SelectTrigger size="sm" aria-label="Registros por página">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {opcoesLimite.map((opcao) => (
              <SelectItem key={opcao} value={String(opcao)}>
                {opcao}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>
          {total} {total === 1 ? "registro" : "registros"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={pagina <= 1}
          onClick={() => onMudarPagina(pagina - 1)}
        >
          <ChevronLeft aria-hidden="true" />
          Anterior
        </Button>
        <span className="text-sm">
          Página {pagina} de {totalPaginas}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={pagina >= totalPaginas}
          onClick={() => onMudarPagina(pagina + 1)}
        >
          Próxima
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
