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
import { CampoFormulario } from "./CampoFormulario";
import {
  montarValores,
  validarFormulario,
  type Campo,
  type ErrosFormulario,
  type ValorCampo,
  type Valores,
} from "@/data/formulario";
import type { ErroApi } from "@/lib/api/erros";

type FormModalProps = {
  aberto: boolean;
  titulo: string;
  descricao?: string;
  campos: Campo[];
  valoresIniciais?: Valores;
  enviando?: boolean;
  erroApi?: ErroApi | null;
  textoSalvar?: string;
  validar?: (valores: Valores) => ErrosFormulario;
  onSalvar: (valores: Valores) => void;
  onFechar: () => void;
};

export function FormModal({
  aberto,
  titulo,
  descricao,
  onFechar,
  ...props
}: FormModalProps) {
  return (
    <Dialog
      open={aberto}
      onOpenChange={(abrir) => {
        if (!abrir) onFechar();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>
            {descricao ?? "Campos com * são obrigatórios."}
          </DialogDescription>
        </DialogHeader>
        <Formulario onFechar={onFechar} {...props} />
      </DialogContent>
    </Dialog>
  );
}

type FormularioProps = Omit<FormModalProps, "aberto" | "titulo" | "descricao">;

function Formulario({
  campos,
  valoresIniciais,
  enviando = false,
  erroApi,
  textoSalvar = "Salvar",
  validar,
  onSalvar,
  onFechar,
}: FormularioProps) {
  const [valores, setValores] = useState(() =>
    montarValores(campos, valoresIniciais),
  );
  const [erros, setErros] = useState<ErrosFormulario>({});

  function mudarCampo(nome: string, valor: ValorCampo) {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setErros((atuais) => ({ ...atuais, [nome]: "" }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = {
      ...validar?.(valores),
      ...validarFormulario(campos, valores),
    };
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;
    onSalvar(valores);
  }

  const mensagensApi = erroApi ? (erroApi.campos ?? [erroApi.mensagem]) : [];

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
      {mensagensApi.length > 0 && (
        <div
          role="alert"
          className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <ul className="list-inside list-disc">
            {mensagensApi.map((mensagem) => (
              <li key={mensagem}>{mensagem}</li>
            ))}
          </ul>
        </div>
      )}

      {campos.map((campo) => (
        <CampoFormulario
          key={campo.nome}
          campo={campo}
          valor={valores[campo.nome]}
          erro={erros[campo.nome]}
          onMudar={(valor) => mudarCampo(campo.nome, valor)}
        />
      ))}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onFechar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={enviando}>
          {enviando ? "Salvando..." : textoSalvar}
        </Button>
      </DialogFooter>
    </form>
  );
}
