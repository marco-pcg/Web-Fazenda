"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/shared/PasswordInput";
import type { RegistroPayload } from "@/data/auth/usuario";
import {
  montarValores,
  validarFormulario,
  type Campo,
  type ErrosFormulario,
} from "@/data/formulario";

const camposRegistro: Campo[] = [
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
  { nome: "email", rotulo: "E-mail", tipo: "email", obrigatorio: true },
  { nome: "senha", rotulo: "Senha", tipo: "senha", obrigatorio: true, min: 6 },
];

type Props = {
  erro?: string | null;
  enviando?: boolean;
  onRegistrar: (dados: RegistroPayload) => void;
};

export function RegistroForm({ erro, enviando = false, onRegistrar }: Props) {
  const [valores, setValores] = useState(() => montarValores(camposRegistro));
  const [erros, setErros] = useState<ErrosFormulario>({});

  function mudarCampo(nome: string, valor: string) {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setErros((atuais) => ({ ...atuais, [nome]: "" }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = validarFormulario(camposRegistro, valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    onRegistrar({
      nome: String(valores.nome).trim(),
      email: String(valores.email).trim(),
      senha: String(valores.senha),
    });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <Sprout className="size-8" aria-hidden="true" />
        <CardTitle className="text-xl">Criar conta</CardTitle>
        <CardDescription>Preencha seus dados para acessar o Web Fazenda</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
          {erro && (
            <p
              role="alert"
              className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {erro}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="registro-nome">Nome *</Label>
            <Input
              id="registro-nome"
              type="text"
              placeholder="Seu nome completo"
              value={String(valores.nome)}
              aria-invalid={!!erros.nome}
              onChange={(evento) => mudarCampo("nome", evento.target.value)}
            />
            {erros.nome && <p className="text-sm text-destructive">{erros.nome}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="registro-email">E-mail *</Label>
            <Input
              id="registro-email"
              type="email"
              placeholder="voce@webfazenda.com"
              value={String(valores.email)}
              aria-invalid={!!erros.email}
              onChange={(evento) => mudarCampo("email", evento.target.value)}
            />
            {erros.email && <p className="text-sm text-destructive">{erros.email}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="registro-senha">Senha *</Label>
            <PasswordInput
              id="registro-senha"
              placeholder="Mínimo de 6 caracteres"
              value={String(valores.senha)}
              aria-invalid={!!erros.senha}
              onChange={(evento) => mudarCampo("senha", evento.target.value)}
            />
            {erros.senha && <p className="text-sm text-destructive">{erros.senha}</p>}
          </div>

          <Button type="submit" disabled={enviando}>
            {enviando ? "Cadastrando..." : "Criar conta"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link href="/login" className="text-primary underline-offset-4 hover:underline">
              Entrar
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
