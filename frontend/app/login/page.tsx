"use client";

import { LoginForm } from "@/components/auth/LoginForm";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useLogin } from "@/hooks/useLogin";

export default function LoginPage() {
  const { enviar, erro, enviando } = useLogin();

  return (
    <main className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <LoginForm onEntrar={enviar} erro={erro} enviando={enviando} />
    </main>
  );
}
