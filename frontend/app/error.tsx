"use client";

import { ErrorState } from "@/components/shared/ErrorState";

export default function ErroPage({ reset }: { reset: () => void }) {
  return (
    <ErrorState
      mensagem="Algo deu errado ao carregar esta tela."
      onTentarNovamente={reset}
    />
  );
}
