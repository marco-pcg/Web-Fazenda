import { useState } from "react";
import { toast } from "sonner";
import { traduzirErro, type ErroApi } from "@/lib/api/erros";

export function useMutacao<A extends unknown[]>(
  acao: (...args: A) => Promise<{ status: number }>,
  mensagemSucesso?: string | false,
) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<ErroApi | null>(null);

  async function executar(...args: A) {
    setEnviando(true);
    setErro(null);
    try {
      const resposta = await acao(...args);
      const padrao = resposta.status === 201 ? "Criado com sucesso" : "Salvo";
      if (mensagemSucesso !== false) toast.success(mensagemSucesso ?? padrao);
      return true;
    } catch (e) {
      const traduzido = traduzirErro(e);
      setErro(traduzido);
      toast.error(traduzido.mensagem);
      return false;
    } finally {
      setEnviando(false);
    }
  }

  function limparErro() {
    setErro(null);
  }

  return { executar, enviando, erro, limparErro };
}
