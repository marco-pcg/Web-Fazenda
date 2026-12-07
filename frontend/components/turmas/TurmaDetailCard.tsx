"use client";

import { useState, type FormEvent } from "react";
import { GraduationCap, UserPlus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { TurmaDetalhe } from "@/data/turmas/turma";

type OpcaoAluno = {
  id: string;
  nome: string;
  email: string;
};

type Props = {
  turma: TurmaDetalhe;
  alunosDisponiveis?: OpcaoAluno[];
  podeMatricular?: boolean;
  matriculando?: boolean;
  erroMatricula?: string | null;
  onMatricular: (alunoId: string) => void;
};

const regexUuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function TurmaDetailCard({
  turma,
  alunosDisponiveis = [],
  podeMatricular = true,
  matriculando = false,
  erroMatricula,
  onMatricular,
}: Props) {
  const [alunoId, setAlunoId] = useState("");
  const [erroCampo, setErroCampo] = useState("");

  const capacidade = turma.maxAlunos > 0 ? turma.maxAlunos : 40;
  const ocupadas = turma.alunos.length;
  const lotada = ocupadas >= capacidade;

  const idsMatriculados = new Set(turma.alunos.map((a) => a.id));
  const candidatos = alunosDisponiveis.filter((a) => !idsMatriculados.has(a.id));

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (lotada) return;

    const idLimpo = alunoId.trim();
    if (!idLimpo) {
      setErroCampo("Selecione ou informe o ID do aluno");
      return;
    }
    if (!regexUuid.test(idLimpo)) {
      setErroCampo("Informe um UUID de aluno válido");
      return;
    }

    setErroCampo("");
    onMatricular(idLimpo);
    setAlunoId("");
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-1 size-6 text-primary" aria-hidden="true" />
            <div>
              <CardTitle>{turma.nome}</CardTitle>
              <CardDescription>
                Código {turma.codigo} · Ano letivo {turma.ano}
              </CardDescription>
            </div>
          </div>

          <Badge variant={lotada ? "destructive" : "secondary"} data-testid="vagas-turma">
            {ocupadas} de {capacidade} vagas
          </Badge>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Professor responsável</p>
            <p className="mt-1 font-medium">
              {turma.professorNome || turma.professorId}
            </p>
            {turma.professorEmail && (
              <p className="text-sm text-muted-foreground">{turma.professorEmail}</p>
            )}
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Situação da turma</p>
            <p className="mt-1 text-sm">
              {lotada
                ? "Turma lotada"
                : `${capacidade - ocupadas} vaga(s) disponível(is)`}
            </p>
          </div>
        </CardContent>
      </Card>

      {podeMatricular && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserPlus className="size-5 text-primary" aria-hidden="true" />
              <CardTitle className="text-base">Matricular aluno</CardTitle>
            </div>
            <CardDescription>
              {lotada
                ? "A turma atingiu o limite máximo de alunos."
                : "Vincule um aluno a esta turma."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              noValidate
              onSubmit={enviar}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="matricula-aluno">Aluno</Label>
                {candidatos.length > 0 ? (
                  <Select
                    value={alunoId}
                    onValueChange={(valor) => {
                      setAlunoId(valor);
                      setErroCampo("");
                    }}
                    disabled={lotada || matriculando}
                  >
                    <SelectTrigger id="matricula-aluno" className="w-full">
                      <SelectValue placeholder="Selecione um aluno" />
                    </SelectTrigger>
                    <SelectContent>
                      {candidatos.map((aluno) => (
                        <SelectItem key={aluno.id} value={aluno.id}>
                          {aluno.nome} ({aluno.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id="matricula-aluno"
                    type="text"
                    placeholder="UUID do aluno"
                    value={alunoId}
                    disabled={lotada || matriculando}
                    aria-invalid={!!erroCampo}
                    onChange={(e) => {
                      setAlunoId(e.target.value);
                      setErroCampo("");
                    }}
                  />
                )}
                {erroCampo && <p className="text-sm text-destructive">{erroCampo}</p>}
              </div>

              <Button type="submit" disabled={lotada || matriculando}>
                {matriculando ? "Matriculando..." : "Matricular"}
              </Button>
            </form>

            {erroMatricula && (
              <p
                role="alert"
                className="mt-3 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {erroMatricula}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="size-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-base">
              Alunos matriculados ({ocupadas})
            </CardTitle>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4">
          {turma.alunos.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum aluno matriculado nesta turma ainda.
            </p>
          ) : (
            <ul className="divide-y">
              {turma.alunos.map((aluno) => (
                <li
                  key={aluno.id}
                  className="flex flex-col justify-between gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <span className="font-medium">{aluno.nome}</span>
                  <span className="text-sm text-muted-foreground">{aluno.email}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
