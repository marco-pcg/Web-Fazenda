"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Sidebar } from "@/components/shared/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useMenu } from "@/hooks/useMenu";

export function AppLayout({ children }: { children: ReactNode }) {
  const { usuario, sair } = useAuth();
  const itens = useMenu();
  const caminhoAtual = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        email={usuario?.email ?? ""}
        perfil={usuario?.perfil ?? ""}
        onSair={sair}
        onAbrirMenu={() => setMenuAberto(true)}
      />
      <div className="flex flex-1">
        <Sidebar
          itens={itens}
          caminhoAtual={caminhoAtual}
          aberto={menuAberto}
          onFechar={() => setMenuAberto(false)}
        />
        <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
