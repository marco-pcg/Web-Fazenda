import { useState } from "react";
import { cotacoesService } from "@/services/cotacoes/cotacoes.service";
import { traduzirErro } from "@/lib/api/erros";
import type { Cotacao } from "@/data/cotacoes/cotacao";

export function useCotacaoAtual(aoConsultar?: () => void) {
  const [resultado, setResultado] = useState<Cotacao | null>(null);
  const [consultando, setConsultando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function consultar(produtoId: string, fazendaId: string) {
    setConsultando(true);
    setErro(null);
    try {
      setResultado(await cotacoesService.atual(produtoId, fazendaId));
      aoConsultar?.();
    } catch (e) {
      setResultado(null);
      setErro(traduzirErro(e).mensagem);
    } finally {
      setConsultando(false);
    }
  }

  return { resultado, consultando, erro, consultar };
}
