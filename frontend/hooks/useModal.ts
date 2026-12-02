import { useState } from "react";

export function useModal<T>() {
  const [aberto, setAberto] = useState(false);
  const [item, setItem] = useState<T | null>(null);

  function abrir(novoItem: T | null = null) {
    setItem(novoItem);
    setAberto(true);
  }

  function fechar() {
    setAberto(false);
    setItem(null);
  }

  return { aberto, item, abrir, fechar };
}
