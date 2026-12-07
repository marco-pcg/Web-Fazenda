"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FormModal } from "@/components/shared/FormModal";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { TurmaDetailCard } from "@/components/turmas/TurmaDetailCard";
import {
  camposTurma,
  paraTurmaPayload,
  paraValoresTurma,
  type TurmaDetalhe,
} from "@/data/turmas/turma";
import type { UsuarioSistema } from "@/data/usuarios/usuario";
import type { Valores } from "@/data/formulario";
import { useAuth } from "@/hooks/useAuth";
import { useMutacao } from "@/hooks/useMutacao";
import { traduzirErro } from "@/lib/api/erros";
import { turmasService } from "@/services/turmas/turmas.service";
import { usuariosService } from "@/services/usuarios/usuarios.service";

export default function DetalheTurmaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { pode } = useAuth();

  const [turma, setTurma] = useState<TurmaDetalhe | null>(null);
  const [alunos, setAlunos] = useState<UsuarioSistema[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const podeListarUsuarios = pode("usuarios:listar");

  const salvarTurma = useMutacao((valores: Valores) =>
    turmasService.editar(id, paraTurmaPayload(valores)),
  );
  const removerTurma = useMutacao(
    () => turmasService.excluir(id),
    "Turma removida",
  );
  const matricular = useMutacao(
    (alunoId: string) => turmasService.matricularAluno(id, alunoId),
    "Aluno matriculado com sucesso",
  );

  useEffect(() => {
    let ativo = true;
    turmasService
      .buscarPorId(id)
      .then((dados) => {
        if (!ativo) return;
        setTurma(dados);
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
    if (!podeListarUsuarios) return;
    let ativo = true;
    usuariosService
      .listar({ page: 1, limit: 100, perfil: "aluno" })
      .then((pagina) => {
        if (ativo) setAlunos(pagina.itens);
      })
      .catch(() => {
        if (ativo) setAlunos([]);
      });
    return () => {
      ativo = false;
    };
  }, [podeListarUsuarios]);

  function recarregar() {
    setCarregando(true);
    setErro(null);
    setVersao((atual) => atual + 1);
  }

  async function aoSalvar(valores: Valores) {
    if (await salvarTurma.executar(valores)) {
      setEditando(false);
      recarregar();
    }
  }

  async function aoExcluir() {
    if (await removerTurma.executar()) {
      router.push("/turmas");
    }
  }

  async function aoMatricular(alunoId: string) {
    if (await matricular.executar(alunoId)) {
      recarregar();
    }
  }

  return (
    <>
      <PageHeader
        titulo={turma?.nome ?? "Detalhe da turma"}
        descricao="Acompanhe vagas, alunos matriculados e novas matrículas"
        acoes={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/turmas">
                <ArrowLeft aria-hidden="true" />
                Voltar
              </Link>
            </Button>
            {turma && pode("turmas:editar") && (
              <Button variant="outline" onClick={() => setEditando(true)}>
                <Pencil aria-hidden="true" />
                Editar
              </Button>
            )}
            {turma && pode("turmas:deletar") && (
              <Button variant="destructive" onClick={() => setExcluindo(true)}>
                <Trash2 aria-hidden="true" />
                Excluir
              </Button>
            )}
          </div>
        }
      />

      {carregando ? (
        <LoadingState linhas={5} texto="Carregando turma..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : turma ? (
        <TurmaDetailCard
          turma={turma}
          alunosDisponiveis={alunos}
          podeMatricular={pode("turmas:editar")}
          matriculando={matricular.enviando}
          erroMatricula={matricular.erro?.mensagem}
          onMatricular={aoMatricular}
        />
      ) : null}

      {turma && (
        <>
          <FormModal
            aberto={editando}
            titulo="Editar turma"
            campos={camposTurma}
            valoresIniciais={paraValoresTurma(turma)}
            enviando={salvarTurma.enviando}
            erroApi={salvarTurma.erro}
            onSalvar={aoSalvar}
            onFechar={() => {
              setEditando(false);
              salvarTurma.limparErro();
            }}
          />

          <ConfirmDialog
            aberto={excluindo}
            titulo="Excluir turma"
            descricao={`Tem certeza que deseja excluir a turma "${turma.nome}"?`}
            textoConfirmar="Excluir"
            carregando={removerTurma.enviando}
            onConfirmar={aoExcluir}
            onCancelar={() => setExcluindo(false)}
          />
        </>
      )}
    </>
  );
}
