import { FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Opcao } from "@/data/formulario";

const TODOS = "__todos";

const tiposFiltro = { texto: "text", numero: "number", data: "date", select: "text" };

export type Filtro = {
  nome: string;
  rotulo: string;
  tipo: "texto" | "select" | "numero" | "data";
  opcoes?: Opcao[];
  placeholder?: string;
};

type FilterBarProps = {
  filtros: Filtro[];
  valores: Record<string, string>;
  onMudar: (nome: string, valor: string) => void;
  onLimpar: () => void;
};

export function FilterBar({
  filtros,
  valores,
  onMudar,
  onLimpar,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      {filtros.map((filtro) => {
        const id = `filtro-${filtro.nome}`;
        const valor = valores[filtro.nome] ?? "";
        return (
          <div key={filtro.nome} className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{filtro.rotulo}</Label>
            {filtro.tipo === "select" ? (
              <Select
                value={valor === "" ? TODOS : valor}
                onValueChange={(novo) =>
                  onMudar(filtro.nome, novo === TODOS ? "" : novo)
                }
              >
                <SelectTrigger id={id} className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TODOS}>Todos</SelectItem>
                  {filtro.opcoes?.map((opcao) => (
                    <SelectItem key={opcao.valor} value={opcao.valor}>
                      {opcao.rotulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={id}
                type={tiposFiltro[filtro.tipo]}
                className="w-44"
                placeholder={filtro.placeholder}
                value={valor}
                onChange={(evento) => onMudar(filtro.nome, evento.target.value)}
              />
            )}
          </div>
        );
      })}
      <Button variant="ghost" onClick={onLimpar}>
        <FilterX aria-hidden="true" />
        Limpar filtros
      </Button>
    </div>
  );
}
