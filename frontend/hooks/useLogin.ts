import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";
import { traduzirErro } from "@/lib/api/erros";

export function useLogin() {
  const { entrar, usuario } = useAuth();
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (usuario) router.replace("/");
  }, [usuario, router]);

  async function enviar(email: string, senha: string) {
    setEnviando(true);
    setErro(null);
    try {
      await entrar(email, senha);
    } catch (e) {
      const traduzido = traduzirErro(e);
      setErro(
        traduzido.status === 401
          ? "E-mail ou senha incorretos"
          : traduzido.mensagem,
      );
    } finally {
      setEnviando(false);
    }
  }

  return { enviar, erro, enviando };
}
