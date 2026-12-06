import { useEffect, useState } from "react";
import { traduzirErro } from "@/lib/api/erros";

export function useCarregamento<T>(buscar: () => Promise<T>, inicial: T, ativo = true) {
  const [dados, setDados] = useState<T>(inicial);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    buscar()
      .then((resultado) => {
        if (!vivo) return;
        setDados(resultado);
        setErro(null);
      })
      .catch((e) => {
        if (vivo) setErro(traduzirErro(e).mensagem);
      });
    return () => {
      vivo = false;
    };
  }, [buscar, ativo, versao]);

  function recarregar() {
    setVersao((atual) => atual + 1);
  }

  return { dados, erro, recarregar };
}
