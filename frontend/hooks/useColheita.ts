import { useEffect, useState } from "react";
import { colheitasService } from "@/services/colheitas/colheitas.service";
import type { Colheita } from "@/data/colheitas/colheita";
import { traduzirErro } from "@/lib/api/erros";
export function useColheita(id: string) {
  const [colheita, setColheita] = useState<Colheita | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    let ativo = true;
    colheitasService
      .obter(id)
      .then((c) => {
        if (ativo) {
          setColheita(c);
          setErro(null);
        }
      })
      .catch((e) => {
        if (ativo) setErro(traduzirErro(e).mensagem);
      });
    return () => {
      ativo = false;
    };
  }, [id, versao]);
  return { colheita, erro, recarregar: () => setVersao((v) => v + 1) };
}
