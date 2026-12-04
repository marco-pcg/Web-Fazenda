"use client";

import { createContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth/auth.service";
import { paraUsuario, type Usuario } from "@/data/auth/usuario";
import { apagarToken, lerToken, salvarToken } from "@/lib/api/token";

type AuthContextValor = {
  token: string | null;
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => void;
  pode: (permissao?: string) => boolean;
};

export const AuthContext = createContext<AuthContextValor | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarSessao() {
      const salvo = lerToken();
      if (!salvo) return;
      try {
        const dados = await authService.me();
        setToken(salvo);
        setUsuario(paraUsuario(dados, salvo));
      } catch {
        apagarToken();
      }
    }
    carregarSessao().finally(() => setCarregando(false));
  }, []);

  async function entrar(email: string, senha: string) {
    const novoToken = await authService.login(email, senha);
    salvarToken(novoToken);
    try {
      const dados = await authService.me();
      setToken(novoToken);
      setUsuario(paraUsuario(dados, novoToken));
    } catch (erro) {
      apagarToken();
      throw erro;
    }
  }

  function sair() {
    apagarToken();
    setToken(null);
    setUsuario(null);
    router.replace("/login");
  }

  function pode(permissao?: string) {
    if (!usuario) return false;
    if (!permissao || usuario.perfil === "admin") return true;
    return usuario.permissoes.includes(permissao);
  }

  return (
    <AuthContext.Provider
      value={{ token, usuario, carregando, entrar, sair, pode }}
    >
      {children}
    </AuthContext.Provider>
  );
}
