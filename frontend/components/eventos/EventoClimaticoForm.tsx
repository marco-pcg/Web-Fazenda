"use client";

import { useState, type FormEvent, type ReactNode } from "react";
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
import type { ErrosFormulario, Opcao } from "@/data/formulario";
import type { ErroApi } from "@/lib/api/erros";
import {
  alvoAoMudarTipo,
  alvosPermitidos,
  dicaMultiplicador,
  opcoesAlvoEvento,
  opcoesTipoEvento,
  paraEventoPayload,
  validarEvento,
  type AlvoEvento,
  type EventoPayload,
  type ValoresEvento,
} from "@/data/eventos/evento";

type EventoClimaticoFormProps = {
  aberto: boolean;
  temporadas: Opcao[];
  enviando?: boolean;
  erroApi?: ErroApi | null;
  onSalvar: (dados: EventoPayload) => void;
  onFechar: () => void;
};

export function EventoClimaticoForm({ aberto, onFechar, ...props }: EventoClimaticoFormProps) {
  return (
    <Dialog
      open={aberto}
      onOpenChange={(abrir) => {
        if (!abrir) onFechar();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo evento climático</DialogTitle>
          <DialogDescription>
            O evento afeta todas as fazendas da turma enquanto estiver ativo.
          </DialogDescription>
        </DialogHeader>
        <Formulario onFechar={onFechar} {...props} />
      </DialogContent>
    </Dialog>
  );
}

const classeSelect = "w-full rounded-md border bg-background px-3 py-2 text-sm";

const valoresIniciais: ValoresEvento = {
  temporada_id: "",
  tipo: "",
  alvo: "",
  multiplicador: "",
  descricao: "",
};

type CampoProps = {
  id: string;
  rotulo: string;
  erro?: string;
  children: ReactNode;
};

function Campo({ id, rotulo, erro, children }: CampoProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{rotulo}</Label>
      {children}
      {erro && <p className="text-sm text-destructive">{erro}</p>}
    </div>
  );
}

function Formulario({
  temporadas,
  enviando = false,
  erroApi,
  onSalvar,
  onFechar,
}: Omit<EventoClimaticoFormProps, "aberto">) {
  const [valores, setValores] = useState<ValoresEvento>({
    ...valoresIniciais,
    temporada_id: temporadas.length === 1 ? temporadas[0].valor : "",
  });
  const [erros, setErros] = useState<ErrosFormulario>({});
  const alvos = opcoesAlvoEvento.filter((opcao) =>
    alvosPermitidos(valores.tipo).includes(opcao.valor as AlvoEvento),
  );
  const mensagensApi = erroApi ? (erroApi.campos ?? [erroApi.mensagem]) : [];
  const semTemporada = temporadas.length === 0;

  function mudar(nome: keyof ValoresEvento, valor: string) {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setErros((atuais) => ({ ...atuais, [nome]: "" }));
  }

  function mudarTipo(tipo: string) {
    setValores((atuais) => ({ ...atuais, tipo, alvo: alvoAoMudarTipo(tipo, atuais.alvo) }));
    setErros((atuais) => ({ ...atuais, tipo: "", alvo: "" }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = validarEvento(valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;
    onSalvar(paraEventoPayload(valores));
  }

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

      {semTemporada && (
        <p role="status" className="rounded-md border p-3 text-sm text-muted-foreground">
          Nenhuma temporada ativa. Avance uma temporada até ATIVA para criar eventos.
        </p>
      )}

      <Campo id="evento-temporada" rotulo="Temporada ativa *" erro={erros.temporada_id}>
        <select
          id="evento-temporada"
          className={classeSelect}
          value={valores.temporada_id}
          onChange={(e) => mudar("temporada_id", e.target.value)}
        >
          <option value="">Selecione</option>
          {temporadas.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
      </Campo>

      <Campo id="evento-tipo" rotulo="Tipo *" erro={erros.tipo}>
        <select
          id="evento-tipo"
          className={classeSelect}
          value={valores.tipo}
          onChange={(e) => mudarTipo(e.target.value)}
        >
          <option value="">Selecione</option>
          {opcoesTipoEvento.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
      </Campo>

      <Campo id="evento-alvo" rotulo="Alvo *" erro={erros.alvo}>
        <select
          id="evento-alvo"
          className={classeSelect}
          value={valores.alvo}
          disabled={valores.tipo === ""}
          onChange={(e) => mudar("alvo", e.target.value)}
        >
          <option value="">{valores.tipo === "" ? "Escolha o tipo primeiro" : "Selecione"}</option>
          {alvos.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
      </Campo>

      <Campo id="evento-multiplicador" rotulo="Multiplicador *" erro={erros.multiplicador}>
        <Input
          id="evento-multiplicador"
          type="number"
          step="any"
          placeholder="Ex.: 0.8"
          value={valores.multiplicador}
          aria-invalid={!!erros.multiplicador}
          onChange={(e) => mudar("multiplicador", e.target.value)}
        />
        <p className="text-xs text-muted-foreground">{dicaMultiplicador(valores.tipo)}</p>
      </Campo>

      <Campo id="evento-descricao" rotulo="Descrição" erro={erros.descricao}>
        <Input
          id="evento-descricao"
          value={valores.descricao}
          onChange={(e) => mudar("descricao", e.target.value)}
        />
      </Campo>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onFechar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={enviando || semTemporada}>
          {enviando ? "Salvando..." : "Criar evento"}
        </Button>
      </DialogFooter>
    </form>
  );
}
