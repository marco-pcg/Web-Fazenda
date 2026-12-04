"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";

type SearchInputProps = {
  valor: string;
  onBuscar: (texto: string) => void;
  placeholder?: string;
};

export function SearchInput({
  valor,
  onBuscar,
  placeholder = "Buscar...",
}: SearchInputProps) {
  const [texto, setTexto] = useState(valor);
  const [valorAnterior, setValorAnterior] = useState(valor);
  const textoAtrasado = useDebounce(texto, 400);

  if (valor !== valorAnterior) {
    setValorAnterior(valor);
    setTexto(valor);
  }

  useEffect(() => {
    if (textoAtrasado === texto && textoAtrasado !== valor) {
      onBuscar(textoAtrasado);
    }
  }, [textoAtrasado, texto, valor, onBuscar]);

  return (
    <div className="relative w-full sm:max-w-xs">
      <Search
        className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        aria-label="Buscar"
        placeholder={placeholder}
        className="pl-8"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
      />
    </div>
  );
}
