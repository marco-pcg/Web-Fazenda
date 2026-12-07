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
import { CampoFormulario } from "@/components/shared/CampoFormulario";
import {
  montarValores,
  validarFormulario,
  type Campo,
  type ErrosFormulario,
  type ValorCampo,
} from "@/data/formulario";

const camposLogin: Campo[] = [
  { nome: "email", rotulo: "E-mail", tipo: "email", obrigatorio: true },
  { nome: "senha", rotulo: "Senha", tipo: "senha", obrigatorio: true, min: 6 },
];

type LoginFormProps = {
  erro?: string | null;
  enviando?: boolean;
  onEntrar: (email: string, senha: string) => void;
};

export function LoginForm({ erro, enviando = false, onEntrar }: LoginFormProps) {
  const [valores, setValores] = useState(() => montarValores(camposLogin));
  const [erros, setErros] = useState<ErrosFormulario>({});

  function mudarCampo(nome: string, valor: ValorCampo) {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setErros((atuais) => ({ ...atuais, [nome]: "" }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = validarFormulario(camposLogin, valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;
    onEntrar(String(valores.email).trim(), String(valores.senha));
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <Sprout className="size-8" aria-hidden="true" />
        <CardTitle className="text-xl">Web Fazenda</CardTitle>
        <CardDescription>Entre com seu e-mail e senha</CardDescription>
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
          {camposLogin.map((campo) => (
            <CampoFormulario
              key={campo.nome}
              campo={campo}
              valor={valores[campo.nome]}
              erro={erros[campo.nome]}
              onMudar={(valor) => mudarCampo(campo.nome, valor)}
            />
          ))}
          <Button type="submit" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Não tem conta?{" "}
            <Link href="/registro" className="text-primary underline-offset-4 hover:underline">
              Criar conta
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
