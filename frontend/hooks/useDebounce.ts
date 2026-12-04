import { useEffect, useState } from "react";

export function useDebounce<T>(valor: T, atraso = 400) {
  const [valorAtrasado, setValorAtrasado] = useState(valor);

  useEffect(() => {
    const timer = setTimeout(() => setValorAtrasado(valor), atraso);
    return () => clearTimeout(timer);
  }, [valor, atraso]);

  return valorAtrasado;
}
