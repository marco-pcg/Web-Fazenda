"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import type { Permissao } from "@/data/permissoes/permissao";

type Props = {
  permissoes: Permissao[];
  selecionadas: string[];
  onSalvar: (ids: string[]) => void;
  salvando?: boolean;
  podeEditar?: boolean;
  erro?: string | null;
};

function organizarGrade(permissoes: Permissao[]) {
  const modulos = Array.from(new Set(permissoes.map((p) => p.modulo))).sort();
  const acoes = Array.from(new Set(permissoes.map((p) => p.acao))).sort();
  const porModulo = new Map<string, Permissao[]>();
  const porCelula = new Map<string, Permissao>();

  for (const permissao of permissoes) {
    const lista = porModulo.get(permissao.modulo) ?? [];
    lista.push(permissao);
    porModulo.set(permissao.modulo, lista);
    porCelula.set(`${permissao.modulo}:${permissao.acao}`, permissao);
  }

  return { modulos, acoes, porModulo, porCelula };
}

export function PermissoesMatrix({
  permissoes,
  selecionadas,
  onSalvar,
  salvando = false,
  podeEditar = true,
  erro,
}: Props) {
  const [marcadas, setMarcadas] = useState<string[]>(selecionadas);
  const [anterior, setAnterior] = useState<string[]>(selecionadas);

  if (selecionadas !== anterior) {
    setAnterior(selecionadas);
    setMarcadas(selecionadas);
  }

  const { modulos, acoes, porModulo, porCelula } = organizarGrade(permissoes);
  const conjuntoMarcadas = new Set(marcadas);

  function alternarPermissao(id: string) {
    setMarcadas((atuais) =>
      atuais.includes(id)
        ? atuais.filter((item) => item !== id)
        : [...atuais, id],
    );
  }

  function moduloCompleto(modulo: string) {
    const lista = porModulo.get(modulo) ?? [];
    return lista.length > 0 && lista.every((p) => conjuntoMarcadas.has(p.id));
  }

  function alternarModulo(modulo: string) {
    const idsModulo = (porModulo.get(modulo) ?? []).map((p) => p.id);
    const todasMarcadas = moduloCompleto(modulo);

    setMarcadas((atuais) => {
      if (todasMarcadas) {
        return atuais.filter((id) => !idsModulo.includes(id));
      }
      return Array.from(new Set([...atuais, ...idsModulo]));
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Permissões do perfil</CardTitle>
          <CardDescription>
            Marque as ações permitidas por módulo para este perfil
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary" data-testid="contador-permissoes">
            {marcadas.length} de {permissoes.length} selecionadas
          </Badge>
          {podeEditar && (
            <Button
              type="button"
              onClick={() => onSalvar(marcadas)}
              disabled={salvando || permissoes.length === 0}
            >
              <Save aria-hidden="true" />
              {salvando ? "Salvando..." : "Salvar permissões"}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {erro && (
          <p
            role="alert"
            className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {erro}
          </p>
        )}

        {permissoes.length === 0 ? (
          <EmptyState
            titulo="Nenhuma permissão cadastrada"
            descricao="Cadastre permissões antes de vinculá-las a um perfil."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Módulo</TableHead>
                  <TableHead className="text-center">Marcar módulo inteiro</TableHead>
                  {acoes.map((acao) => (
                    <TableHead key={acao} className="text-center capitalize">
                      {acao}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {modulos.map((modulo) => {
                  const completo = moduloCompleto(modulo);
                  return (
                    <TableRow key={modulo}>
                      <TableCell className="font-medium capitalize">{modulo}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Checkbox
                            checked={completo}
                            disabled={!podeEditar || salvando}
                            aria-label={`Marcar módulo inteiro ${modulo}`}
                            onCheckedChange={() => alternarModulo(modulo)}
                          />
                        </div>
                      </TableCell>
                      {acoes.map((acao) => {
                        const permissao = porCelula.get(`${modulo}:${acao}`);
                        if (!permissao) {
                          return (
                            <TableCell
                              key={acao}
                              className="text-center text-muted-foreground"
                            >
                              -
                            </TableCell>
                          );
                        }
                        return (
                          <TableCell key={acao} className="text-center">
                            <div className="flex justify-center">
                              <Checkbox
                                checked={conjuntoMarcadas.has(permissao.id)}
                                disabled={!podeEditar || salvando}
                                aria-label={permissao.nome}
                                onCheckedChange={() => alternarPermissao(permissao.id)}
                              />
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
