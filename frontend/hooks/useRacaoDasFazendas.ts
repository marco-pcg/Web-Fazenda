import { useEffect, useState } from "react";
import { estoqueService } from "@/services/estoque/estoque.service";

async function buscarRacao(fazendaId: string) {
  try {
    return [fazendaId, await estoqueService.obterRacao(fazendaId)] as const;
  } catch {
    return [fazendaId, null] as const;
  }
}

export function useRacaoDasFazendas(fazendaIds: string[], ativo = true) {
  const [racao, setRacao] = useState<Record<string, number | null>>({});
  const [versao, setVersao] = useState(0);
  const chave = [...new Set(fazendaIds)].sort().join(",");

  useEffect(() => {
    if (!ativo || chave === "") return;
    let vivo = true;
    Promise.all(chave.split(",").map(buscarRacao)).then((pares) => {
      if (vivo) setRacao(Object.fromEntries(pares));
    });
    return () => {
      vivo = false;
    };
  }, [chave, ativo, versao]);

  function recarregar() {
    setVersao((atual) => atual + 1);
  }

  return { racao, recarregar };
}
