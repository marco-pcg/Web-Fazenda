import { EmptyState } from "@/components/shared/content-state";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth/server";
export default async function AccountPage() {
  if (process.env.AUTH_REQUIRED !== "true")
    return (
      <EmptyState
        title="Acesso livre ativado"
        description="Você pode explorar a plataforma sem entrar em uma conta."
      />
    );
  const user = await requireUser();
  return (
    <section className="space-y-6">
      <PageHeader title="Minha conta" />
      <dl className="grid gap-4">
        <div>
          <dt className="text-sm text-muted-foreground">E-mail</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Perfil</dt>
          <dd>{user.perfil}</dd>
        </div>
      </dl>
    </section>
  );
}
