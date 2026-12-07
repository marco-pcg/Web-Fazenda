"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  KeyRound,
  MailSearch,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumoAcessoCard } from "@/components/acesso/ResumoAcessoCard";
import { LoadingState } from "@/components/shared/LoadingState";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuth } from "@/hooks/useAuth";
import { perfisService } from "@/services/perfis/perfis.service";
import { permissoesService } from "@/services/permissoes/permissoes.service";
import { turmasService } from "@/services/turmas/turmas.service";
import { usuariosService } from "@/services/usuarios/usuarios.service";

type Totais = {
  usuarios: number | null;
  turmas: number | null;
  perfis: number | null;
  permissoes: number | null;
};

export default function PainelAcessoPage() {
  const { pode } = useAuth();
  const [totais, setTotais] = useState<Totais>({
    usuarios: null,
    turmas: null,
    perfis: null,
    permissoes: null,
  });
  const [carregando, setCarregando] = useState(true);

  const podeUsuarios = pode("usuarios:listar");
  const podeTurmas = pode("turmas:listar");
  const podePerfis = pode("perfis:listar");
  const podePermissoes = pode("permissoes:listar");

  useEffect(() => {
    let ativo = true;

    Promise.all([
      podeUsuarios
        ? usuariosService.listar({ page: 1, limit: 1 }).then((r) => r.total).catch(() => null)
        : Promise.resolve(null),
      podeTurmas
        ? turmasService.listar({ page: 1, limit: 1 }).then((r) => r.total).catch(() => null)
        : Promise.resolve(null),
      podePerfis
        ? perfisService.listar({ page: 1, limit: 1 }).then((r) => r.total).catch(() => null)
        : Promise.resolve(null),
      podePermissoes
        ? permissoesService.listar({ page: 1, limit: 1 }).then((r) => r.total).catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([usuarios, turmas, perfis, permissoes]) => {
        if (!ativo) return;
        setTotais({ usuarios, turmas, perfis, permissoes });
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [podeUsuarios, podeTurmas, podePerfis, podePermissoes]);

  return (
    <>
      <PageHeader
        titulo="Controle de acesso"
        descricao="Visão geral de usuários, turmas, perfis e permissões"
        acoes={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/meu-perfil">
                <UserRound aria-hidden="true" />
                Meu perfil
              </Link>
            </Button>
            {pode("usuarios:visualizar") && (
              <Button variant="outline" asChild>
                <Link href="/usuarios/buscar-email">
                  <MailSearch aria-hidden="true" />
                  Buscar por e-mail
                </Link>
              </Button>
            )}
          </div>
        }
      />

      {carregando ? (
        <LoadingState linhas={4} texto="Carregando resumo..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {podeUsuarios && (
            <ResumoAcessoCard
              titulo="Usuários"
              descricao="Contas cadastradas no sistema"
              total={totais.usuarios}
              href="/usuarios"
              icone={Users}
            />
          )}
          {podeTurmas && (
            <ResumoAcessoCard
              titulo="Turmas"
              descricao="Turmas e matrículas ativas"
              total={totais.turmas}
              href="/turmas"
              icone={GraduationCap}
            />
          )}
          {podePerfis && (
            <ResumoAcessoCard
              titulo="Perfis"
              descricao="Perfis de acesso configurados"
              total={totais.perfis}
              href="/perfis"
              icone={ShieldCheck}
            />
          )}
          {podePermissoes && (
            <ResumoAcessoCard
              titulo="Permissões"
              descricao="Ações controladas por módulo"
              total={totais.permissoes}
              href="/permissoes"
              icone={KeyRound}
            />
          )}
        </div>
      )}
    </>
  );
}
