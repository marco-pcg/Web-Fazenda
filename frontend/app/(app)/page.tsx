"use client";

import { CardsAtalho } from "@/components/shared/CardsAtalho";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuth } from "@/hooks/useAuth";
import { useMenu } from "@/hooks/useMenu";

export default function InicioPage() {
  const { usuario } = useAuth();
  const atalhos = useMenu().filter((item) => item.href !== "/");

  return (
    <>
      <PageHeader
        titulo="Início"
        descricao={`Bem-vindo, ${usuario?.email}. Escolha uma área para começar.`}
      />
      <CardsAtalho itens={atalhos} />
    </>
  );
}
