"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PerfilUsuarioCard } from "@/components/auth/PerfilUsuarioCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { paraUsuario, type Usuario } from "@/data/auth/usuario";
import { useAuth } from "@/hooks/useAuth";
import { traduzirErro } from "@/lib/api/erros";
import { authService } from "@/services/auth/auth.service";

export default function MeuPerfilPage() {
  const { token, usuario: usuarioSessao } = useAuth();
  const [usuario, setUsuario] = useState<Usuario | null>(usuarioSessao);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    authService
      .me()
      .then((dados) => {
        if (!ativo) return;
        setUsuario(paraUsuario(dados, token ?? ""));
        setErro(null);
      })
      .catch((e) => {
        if (ativo) setErro(traduzirErro(e).mensagem);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [token, versao]);

  function recarregar() {
    setCarregando(true);
    setErro(null);
    setVersao((atual) => atual + 1);
  }

  return (
    <>
      <PageHeader
        titulo="Meu perfil"
        descricao="Informações da sua conta e permissões ativas"
        acoes={
          <Button variant="outline" onClick={recarregar} disabled={carregando}>
            <RefreshCw aria-hidden="true" />
            Atualizar
          </Button>
        }
      />

      {carregando ? (
        <LoadingState linhas={4} texto="Carregando seu perfil..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : usuario ? (
        <PerfilUsuarioCard usuario={usuario} />
      ) : null}
    </>
  );
}
