import Link from "next/link";
import { Shield, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Usuario } from "@/data/auth/usuario";

type Props = {
  usuario: Usuario;
};

export function PerfilUsuarioCard({ usuario }: Props) {
  const isAdmin = usuario.perfil.toLowerCase() === "admin";

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <UserRound className="size-6 text-primary" aria-hidden="true" />
            <div>
              <CardTitle>{usuario.email}</CardTitle>
              <CardDescription>Dados da sua conta autenticada</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Perfil de acesso</p>
            <Badge variant="secondary" className="mt-1">
              {usuario.perfil}
            </Badge>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Identificador</p>
            <p className="mt-1 font-mono text-sm break-all">{usuario.sub || "-"}</p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-muted-foreground">Turma vinculada</p>
            {usuario.turma_id ? (
              <Link
                href={`/turmas/${usuario.turma_id}`}
                className="mt-1 inline-block font-mono text-sm text-primary underline-offset-4 hover:underline"
              >
                {usuario.turma_id}
              </Link>
            ) : (
              <p className="mt-1 text-sm">Nenhuma turma vinculada</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="size-5 text-primary" aria-hidden="true" />
            <CardTitle className="text-base">Permissões</CardTitle>
          </div>
          <CardDescription>
            {isAdmin
              ? "Perfil administrador possui acesso total ao sistema"
              : `${usuario.permissoes.length} permissão(ões) vinculada(s) ao seu perfil`}
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4">
          {usuario.permissoes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {usuario.permissoes.map((permissao) => (
                <Badge key={permissao} variant="outline">
                  {permissao}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {isAdmin
                ? "Todas as permissões estão liberadas para administradores."
                : "Nenhuma permissão atribuída."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
