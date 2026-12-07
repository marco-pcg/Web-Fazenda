"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, MailSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import type { UsuarioSistema } from "@/data/usuarios/usuario";
import { traduzirErro } from "@/lib/api/erros";
import { usuariosService } from "@/services/usuarios/usuarios.service";

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function BuscarUsuarioEmailPage() {
  const [email, setEmail] = useState("");
  const [erroCampo, setErroCampo] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [erroApi, setErroApi] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<UsuarioSistema | null>(null);

  async function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const limpo = email.trim();
    if (!limpo) {
      setErroCampo("Informe um e-mail para buscar");
      return;
    }
    if (!regexEmail.test(limpo)) {
      setErroCampo("Informe um e-mail válido");
      return;
    }

    setErroCampo("");
    setErroApi(null);
    setUsuario(null);
    setBuscando(true);

    try {
      const encontrado = await usuariosService.buscarPorEmail(limpo);
      setUsuario(encontrado);
    } catch (e) {
      const traduzido = traduzirErro(e);
      setErroApi(
        traduzido.status === 404
          ? "Nenhum usuário encontrado com esse e-mail."
          : traduzido.mensagem,
      );
    } finally {
      setBuscando(false);
    }
  }

  return (
    <>
      <PageHeader
        titulo="Buscar usuário por e-mail"
        descricao="Consulte um cadastro específico pelo endereço de e-mail"
        acoes={
          <Button variant="outline" asChild>
            <Link href="/usuarios">
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Consulta direta</CardTitle>
            <CardDescription>Digite o e-mail exato do usuário cadastrado</CardDescription>
          </CardHeader>
          <CardContent>
            <form noValidate onSubmit={buscar} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="busca-email">E-mail *</Label>
                <Input
                  id="busca-email"
                  type="email"
                  placeholder="ana@webfazenda.com"
                  value={email}
                  aria-invalid={!!erroCampo}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErroCampo("");
                  }}
                />
                {erroCampo && <p className="text-sm text-destructive">{erroCampo}</p>}
              </div>
              <Button type="submit" disabled={buscando}>
                <MailSearch aria-hidden="true" />
                {buscando ? "Buscando..." : "Buscar"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {buscando && <LoadingState linhas={3} texto="Buscando usuário..." />}
        {erroApi && <ErrorState mensagem={erroApi} />}

        {usuario && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{usuario.nome}</CardTitle>
                <CardDescription>{usuario.email}</CardDescription>
              </div>
              <Button variant="outline" asChild>
                <Link href={`/usuarios/${usuario.id}`}>Ver detalhes</Link>
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Identificador</p>
                <p className="mt-1 font-mono text-sm break-all">{usuario.id}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Turma vinculada</p>
                <p className="mt-1 font-mono text-sm break-all">
                  {usuario.turmaId ?? "Sem turma"}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
