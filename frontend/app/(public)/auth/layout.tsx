import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = { title: "Autenticação" };
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <nav aria-label="Autenticação" className="flex flex-wrap gap-4 text-sm">
        <Link href="/auth/login" className="underline">
          Entrar
        </Link>
        <Link href="/auth/registro" className="underline">
          Criar conta
        </Link>
        <Link href="/auth/me" className="underline">
          Minha conta
        </Link>
      </nav>
      {children}
    </div>
  );
}
