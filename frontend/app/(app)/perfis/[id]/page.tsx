"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { FormModal } from "@/components/shared/FormModal";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { statusPerfil } from "@/components/perfis/colunasPerfis";
import { PermissoesMatrix } from "@/components/perfis/PermissoesMatrix";
import {
  camposPerfil,
  paraPerfilPayload,
  paraValoresPerfil,
  type PerfilDetalhe,
} from "@/data/perfis/perfil";
import type { Permissao } from "@/data/permissoes/permissao";
import type { Valores } from "@/data/formulario";
import { useAuth } from "@/hooks/useAuth";
import { useMutacao } from "@/hooks/useMutacao";
import { traduzirErro } from "@/lib/api/erros";
import { perfisService } from "@/services/perfis/perfis.service";
import { permissoesService } from "@/services/permissoes/permissoes.service";

export default function DetalhePerfilPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { pode } = useAuth();

  const [perfil, setPerfil] = useState<PerfilDetalhe | null>(null);
  const [todasPermissoes, setTodasPermissoes] = useState<Permissao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  const salvarPerfil = useMutacao((valores: Valores) =>
    perfisService.editar(id, paraPerfilPayload(valores)),
  );
  const salvarPermissoes = useMutacao(
    (ids: string[]) => perfisService.vincularPermissoes(id, ids),
    "Permissões atualizadas com sucesso",
  );
  const removerPerfil = useMutacao(
    () => perfisService.excluir(id),
    "Perfil removido",
  );

  useEffect(() => {
    let ativo = true;
    Promise.all([
      perfisService.buscarPorId(id),
      permissoesService.listarTodas().catch(() => [] as Permissao[]),
    ])
      .then(([dadosPerfil, listaPermissoes]) => {
        if (!ativo) return;
        setPerfil(dadosPerfil);
        setTodasPermissoes(
          listaPermissoes.length > 0 ? listaPermissoes : dadosPerfil.permissoes,
        );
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

  async function aoSalvarPerfil(valores: Valores) {
    if (await salvarPerfil.executar(valores)) {
      setEditando(false);
      recarregar();
    }
  }

  async function aoSalvarPermissoes(ids: string[]) {
    if (await salvarPermissoes.executar(ids)) {
      recarregar();
    }
  }

  async function aoExcluir() {
    if (await removerPerfil.executar()) {
      router.push("/perfis");
    }
  }

  const idsSelecionados = perfil?.permissoes.map((p) => p.id) ?? [];

  return (
    <>
      <PageHeader
        titulo={perfil ? `Perfil: ${perfil.nome}` : "Detalhe do perfil"}
        descricao="Visualize os dados do perfil e configure suas permissões"
        acoes={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/perfis">
                <ArrowLeft aria-hidden="true" />
                Voltar
              </Link>
            </Button>
            {perfil && pode("perfis:editar") && (
              <Button variant="outline" onClick={() => setEditando(true)}>
                <Pencil aria-hidden="true" />
                Editar
              </Button>
            )}
            {perfil && pode("perfis:deletar") && (
              <Button variant="destructive" onClick={() => setExcluindo(true)}>
                <Trash2 aria-hidden="true" />
                Excluir
              </Button>
            )}
          </div>
        }
      />

      {carregando ? (
        <LoadingState linhas={6} texto="Carregando perfil..." />
      ) : erro ? (
        <ErrorState mensagem={erro} onTentarNovamente={recarregar} />
      ) : perfil ? (
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{perfil.nome}</CardTitle>
              <StatusBadge status={perfil.ativo} mapa={statusPerfil} />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Identificador</p>
              <p className="mt-1 font-mono text-sm break-all">{perfil.id}</p>
            </CardContent>
          </Card>

          <PermissoesMatrix
            permissoes={todasPermissoes}
            selecionadas={idsSelecionados}
            salvando={salvarPermissoes.enviando}
            podeEditar={pode("perfis:editar")}
            erro={salvarPermissoes.erro?.mensagem}
            onSalvar={aoSalvarPermissoes}
          />
        </div>
      ) : null}

      {perfil && (
        <>
          <FormModal
            aberto={editando}
            titulo="Editar perfil"
            campos={camposPerfil}
            valoresIniciais={paraValoresPerfil(perfil)}
            enviando={salvarPerfil.enviando}
            erroApi={salvarPerfil.erro}
            onSalvar={aoSalvarPerfil}
            onFechar={() => {
              setEditando(false);
              salvarPerfil.limparErro();
            }}
          />

          <ConfirmDialog
            aberto={excluindo}
            titulo="Excluir perfil"
            descricao={`Tem certeza que deseja excluir o perfil "${perfil.nome}"?`}
            textoConfirmar="Excluir"
            carregando={removerPerfil.enviando}
            onConfirmar={aoExcluir}
            onCancelar={() => setExcluindo(false)}
          />
        </>
      )}
    </>
  );
}
