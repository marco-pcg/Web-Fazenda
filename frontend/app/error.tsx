"use client";

import { ErrorState } from "@/components/shared/content-state";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState message="Não foi possível carregar o conteúdo. Tente novamente." onRetry={reset} />;
}
