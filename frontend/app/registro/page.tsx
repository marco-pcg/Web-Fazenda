"use client";

import { useRouter } from "next/navigation";
import { RegistroForm } from "@/components/auth/RegistroForm";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import type { RegistroPayload } from "@/data/auth/usuario";
import { useMutacao } from "@/hooks/useMutacao";
import { authService } from "@/services/auth/auth.service";

export default function RegistroPage() {
  const router = useRouter();
  const registrar = useMutacao(authService.registro, "Conta criada com sucesso");

  async function aoRegistrar(dados: RegistroPayload) {
    const ok = await registrar.executar(dados);
    if (ok) {
      router.push("/login");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <RegistroForm
        onRegistrar={aoRegistrar}
        erro={registrar.erro?.mensagem}
        enviando={registrar.enviando}
      />
    </main>
  );
}
