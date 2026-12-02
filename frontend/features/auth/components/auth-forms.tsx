"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { EndpointForm } from "@/components/resources/endpoint-form";
import { authRequest } from "@/lib/auth/client";
import { resource } from "../definition";

const loginFields = resource.endpoints.find(
  (endpoint) => endpoint.id === "login",
)!.body;
const registrationFields = resource.endpoints
  .find((endpoint) => endpoint.id === "registro")!
  .body.filter((field) => ["nome", "email", "senha"].includes(field.name));

export function LoginForm() {
  const router = useRouter();
  return (
    <section className="space-y-6">
      <PageHeader
        title="Entrar"
        description="Acesse sua conta na Web Fazenda."
      />
      <EndpointForm
        fields={loginFields}
        passwordAutoComplete="current-password"
        submitLabel="Entrar"
        onSubmit={async (values) => {
          await authRequest("login", values);
          router.replace("/");
          router.refresh();
        }}
      />
      <Link className="text-sm underline" href="/auth/registro">
        Ainda não tem conta? Cadastre-se
      </Link>
    </section>
  );
}
export function RegistrationForm() {
  const [created, setCreated] = useState(false);
  return (
    <section className="space-y-6">
      <PageHeader title="Criar conta" description="Cadastre-se para começar." />
      {created ? (
        <div role="status" className="space-y-3">
          <p>Conta criada. Entre com seu e-mail e senha.</p>
          <Link href="/auth/login" className="underline">
            Entrar na minha conta
          </Link>
        </div>
      ) : (
        <EndpointForm
          fields={registrationFields}
          passwordAutoComplete="new-password"
          submitLabel="Criar conta"
          onSubmit={async (values) => {
            await authRequest("registro", values);
            setCreated(true);
          }}
        />
      )}
    </section>
  );
}
