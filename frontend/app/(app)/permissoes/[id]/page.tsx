"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FormModal } from "@/components/shared/FormModal";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  camposPermissao,
  paraPermissaoPayload,
  paraValoresPermissao,
  type Permissao,
} from "@/data/permissoes/permissao";
import type { Valores } from "@/data/formulario";
import { useAuth } from "@/hooks/useAuth";
import { useMutacao } from "@/hooks/useMutacao";
import { traduzirErro } from "@/lib/api/erros";
import { permissoesService } from "@/services/permissoes/permissoes.service";

export default function DetalhePermissaoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { pode } = useAuth();

  const [permissao, setPermissao] = useState<Permissao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const salvar = useMutacao((valores: Valores) =>
    permissoesService.editar(id, paraPermissaoPayload(valores)),
  );
  const remover = useMutacao(
    () => permissoesService.excluir(id),
    "Permissão removida",
  );

  useEffect(() => {
    let ativo = true;
    permissoesService
      .buscarPorId(id)
      .then((dados) => {
        if (!ativo) return;
        setPermissao(dados);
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
  }, [id, versao]);

  function recarregar() {
    setCarregando(true);
    setErro(null);
    setVersao((atual) => atual + 1);
  }

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      setEditando(false);
      recarregar();
    }
  }

  async function aoExcluir() {
    if (await remover.executar()) {
      router.push("/permissoes");
    }
  }

  return (
    <>
      <PageHeader
        titulo={permissao?.nome ?? "Detalhe da permissão"}
        descricao="Informações da permissão cadastrada"
        acoes={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/permissoes">
                <ArrowLeft aria-hidden="true" />
                Voltar
              </Link>
            </Button>
            {permissao && pode("permissoes:editar") && (
              <Button variant="outline" onClick={() => setEditando(true)}>
                <Pencil aria-hidden="true" />
                Editar
              </Button>
            )}
            {permissao && pode("permissoes:deletar") && (
              <Button variant="destructive" onClick={() => setExcluindo(true)}>
                <Trash2 aria-hidden="true" />
                Excluir
              </Button>
            )}
          </div>
        }
      />

      {carregando ? (
        <LoadingState linhas={4} texto="Carregando permissão..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : permissao ? (
        <Card>
          <CardHeader>
            <CardTitle>{permissao.nome}</CardTitle>
            <CardDescription>{permissao.descricao || "Sem descrição"}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Módulo</p>
              <Badge variant="secondary" className="mt-1">
                {permissao.modulo}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ação</p>
              <Badge variant="outline" className="mt-1">
                {permissao.acao}
              </Badge>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm text-muted-foreground">Identificador</p>
              <p className="mt-1 font-mono text-sm break-all">{permissao.id}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {permissao && (
        <>
          <FormModal
            aberto={editando}
            titulo="Editar permissão"
            campos={camposPermissao}
            valoresIniciais={paraValoresPermissao(permissao)}
            enviando={salvar.enviando}
            erroApi={salvar.erro}
            onSalvar={aoSalvar}
            onFechar={() => {
              setEditando(false);
              salvar.limparErro();
            }}
          />

          <ConfirmDialog
            aberto={excluindo}
            titulo="Excluir permissão"
            descricao={`Tem certeza que deseja excluir a permissão "${permissao.nome}"?`}
            textoConfirmar="Excluir"
            carregando={remover.enviando}
            onConfirmar={aoExcluir}
            onCancelar={() => setExcluindo(false)}
          />
        </>
      )}
    </>
  );
}
