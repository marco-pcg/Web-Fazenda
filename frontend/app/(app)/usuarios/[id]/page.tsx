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
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { UsuarioFormModal } from "@/components/usuarios/UsuarioFormModal";
import type { Perfil } from "@/data/perfis/perfil";
import {
  paraUsuarioUpdatePayload,
  paraValoresUsuario,
  type UsuarioFormValores,
  type UsuarioSistema,
} from "@/data/usuarios/usuario";
import { useAuth } from "@/hooks/useAuth";
import { useMutacao } from "@/hooks/useMutacao";
import { traduzirErro } from "@/lib/api/erros";
import { perfisService } from "@/services/perfis/perfis.service";
import { usuariosService } from "@/services/usuarios/usuarios.service";

export default function DetalheUsuarioPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { pode } = useAuth();

  const [usuario, setUsuario] = useState<UsuarioSistema | null>(null);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const podeListarPerfis = pode("perfis:listar");

  const salvar = useMutacao((valores: UsuarioFormValores) =>
    usuariosService.editar(id, paraUsuarioUpdatePayload(valores)),
  );
  const remover = useMutacao(
    () => usuariosService.excluir(id),
    "Usuário removido",
  );

  useEffect(() => {
    let ativo = true;
    usuariosService
      .buscarPorId(id)
      .then((dados) => {
        if (!ativo) return;
        setUsuario(dados);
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

  useEffect(() => {
    if (!podeListarPerfis) return;
    let ativo = true;
    perfisService
      .listarTodos()
      .then((itens) => {
        if (ativo) setPerfis(itens);
      })
      .catch(() => {
        if (ativo) setPerfis([]);
      });
    return () => {
      ativo = false;
    };
  }, [podeListarPerfis]);

  function recarregar() {
    setCarregando(true);
    setErro(null);
    setVersao((atual) => atual + 1);
  }

  async function aoSalvar(valores: UsuarioFormValores) {
    if (await salvar.executar(valores)) {
      setEditando(false);
      recarregar();
    }
  }

  async function aoExcluir() {
    if (await remover.executar()) {
      router.push("/usuarios");
    }
  }

  return (
    <>
      <PageHeader
        titulo={usuario?.nome ?? "Detalhe do usuário"}
        descricao="Dados cadastrais do usuário"
        acoes={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/usuarios">
                <ArrowLeft aria-hidden="true" />
                Voltar
              </Link>
            </Button>
            {usuario && pode("usuarios:editar") && (
              <Button variant="outline" onClick={() => setEditando(true)}>
                <Pencil aria-hidden="true" />
                Editar
              </Button>
            )}
            {usuario && pode("usuarios:deletar") && (
              <Button variant="destructive" onClick={() => setExcluindo(true)}>
                <Trash2 aria-hidden="true" />
                Excluir
              </Button>
            )}
          </div>
        }
      />

      {carregando ? (
        <LoadingState linhas={4} texto="Carregando usuário..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : usuario ? (
        <Card>
          <CardHeader>
            <CardTitle>{usuario.nome}</CardTitle>
            <CardDescription>{usuario.email}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Perfil</p>
              {usuario.perfilId ? (
                <Link href={`/perfis/${usuario.perfilId}`} className="mt-1 inline-block">
                  <Badge variant="secondary">
                    {usuario.perfilNome || usuario.perfilId}
                  </Badge>
                </Link>
              ) : (
                <p className="mt-1 text-sm">-</p>
              )}
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Turma</p>
              {usuario.turmaId ? (
                <Link
                  href={`/turmas/${usuario.turmaId}`}
                  className="mt-1 inline-block text-sm text-primary underline-offset-4 hover:underline"
                >
                  {usuario.turmaNome || usuario.turmaId}
                </Link>
              ) : (
                <p className="mt-1 text-sm">Sem turma</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <p className="text-sm text-muted-foreground">Identificador</p>
              <p className="mt-1 font-mono text-sm break-all">{usuario.id}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {usuario && (
        <>
          <UsuarioFormModal
            aberto={editando}
            editando
            valoresIniciais={paraValoresUsuario(usuario)}
            perfis={perfis}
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
            titulo="Excluir usuário"
            descricao={`Tem certeza que deseja excluir o usuário "${usuario.nome}"?`}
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
