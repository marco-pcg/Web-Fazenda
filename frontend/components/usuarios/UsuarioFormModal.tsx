"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PasswordInput } from "@/components/shared/PasswordInput";
import type { ErrosFormulario } from "@/data/formulario";
import type { Perfil } from "@/data/perfis/perfil";
import {
  validarUsuarioForm,
  type UsuarioFormValores,
} from "@/data/usuarios/usuario";

type ErroResposta = {
  mensagem: string;
  campos?: string[];
};

type Props = {
  aberto: boolean;
  editando: boolean;
  valoresIniciais: UsuarioFormValores;
  perfis?: Perfil[];
  enviando?: boolean;
  erroApi?: ErroResposta | null;
  onSalvar: (valores: UsuarioFormValores) => void;
  onFechar: () => void;
};

export function UsuarioFormModal({
  aberto,
  editando,
  valoresIniciais,
  perfis = [],
  enviando = false,
  erroApi,
  onSalvar,
  onFechar,
}: Props) {
  const [valores, setValores] = useState<UsuarioFormValores>(valoresIniciais);
  const [erros, setErros] = useState<ErrosFormulario>({});
  const [chaveAnterior, setChaveAnterior] = useState(
    `${aberto}-${JSON.stringify(valoresIniciais)}`,
  );

  const chaveAtual = `${aberto}-${JSON.stringify(valoresIniciais)}`;
  if (chaveAtual !== chaveAnterior) {
    setChaveAnterior(chaveAtual);
    if (aberto) {
      setValores(valoresIniciais);
      setErros({});
    }
  }

  function mudarCampo(campo: keyof UsuarioFormValores, valor: string) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
    setErros((atuais) => ({ ...atuais, [campo]: "" }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = validarUsuarioForm(valores, editando);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;
    onSalvar(valores);
  }

  return (
    <Dialog open={aberto} onOpenChange={(novo) => !novo && onFechar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editando ? "Editar usuário" : "Novo usuário"}</DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados do usuário. Deixe a senha em branco para mantê-la."
              : "Preencha os dados para cadastrar um novo usuário."}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
          {erroApi && (
            <div
              role="alert"
              className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <p>{erroApi.mensagem}</p>
              {erroApi.campos && erroApi.campos.length > 1 && (
                <ul className="mt-1 list-disc pl-4">
                  {erroApi.campos.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="usuario-nome">Nome *</Label>
            <Input
              id="usuario-nome"
              type="text"
              placeholder="Nome completo"
              value={valores.nome}
              aria-invalid={!!erros.nome}
              onChange={(e) => mudarCampo("nome", e.target.value)}
            />
            {erros.nome && <p className="text-sm text-destructive">{erros.nome}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="usuario-email">E-mail *</Label>
            <Input
              id="usuario-email"
              type="email"
              placeholder="usuario@webfazenda.com"
              value={valores.email}
              aria-invalid={!!erros.email}
              onChange={(e) => mudarCampo("email", e.target.value)}
            />
            {erros.email && <p className="text-sm text-destructive">{erros.email}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="usuario-senha">
              {editando ? "Nova senha (opcional)" : "Senha *"}
            </Label>
            <PasswordInput
              id="usuario-senha"
              placeholder="Mínimo de 6 caracteres"
              value={valores.senha}
              aria-invalid={!!erros.senha}
              onChange={(e) => mudarCampo("senha", e.target.value)}
            />
            {erros.senha && <p className="text-sm text-destructive">{erros.senha}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="usuario-perfil">Perfil</Label>
            {perfis.length > 0 ? (
              <Select
                value={valores.perfilId}
                onValueChange={(valor) => mudarCampo("perfilId", valor)}
              >
                <SelectTrigger id="usuario-perfil" className="w-full">
                  <SelectValue placeholder="Selecione um perfil" />
                </SelectTrigger>
                <SelectContent>
                  {perfis.map((perfil) => (
                    <SelectItem key={perfil.id} value={perfil.id}>
                      {perfil.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id="usuario-perfil"
                type="text"
                placeholder="UUID do perfil (opcional)"
                value={valores.perfilId}
                aria-invalid={!!erros.perfilId}
                onChange={(e) => mudarCampo("perfilId", e.target.value)}
              />
            )}
            {erros.perfilId && (
              <p className="text-sm text-destructive">{erros.perfilId}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="usuario-turma">ID da turma (opcional)</Label>
            <Input
              id="usuario-turma"
              type="text"
              placeholder="UUID da turma"
              value={valores.turmaId}
              aria-invalid={!!erros.turmaId}
              onChange={(e) => mudarCampo("turmaId", e.target.value)}
            />
            {erros.turmaId && (
              <p className="text-sm text-destructive">{erros.turmaId}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onFechar} disabled={enviando}>
              Cancelar
            </Button>
            <Button type="submit" disabled={enviando}>
              {enviando ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
