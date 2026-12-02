import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";

export default function NaoEncontrada() {
  return (
    <EmptyState
      titulo="Página não encontrada"
      descricao="Verifique o endereço ou volte ao início."
      acao={
        <Button asChild variant="outline">
          <Link href="/">Voltar ao início</Link>
        </Button>
      }
    />
  );
}
