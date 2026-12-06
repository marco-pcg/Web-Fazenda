"use client";
import { useParams } from "next/navigation";
import { PainelFazenda } from "@/components/fazendas/PainelFazenda";
import { useDadosFazenda } from "@/hooks/useDadosFazenda";
import { useOperacoesPlantio } from "@/hooks/useOperacoesPlantio";
import { useAuth } from "@/hooks/useAuth";
export default function DetalheFazenda() {
  const { id } = useParams<{ id: string }>();
  const { pode } = useAuth();
  const painel = useDadosFazenda(id);
  const operacoes = useOperacoesPlantio(painel.recarregar);
  return (
    <PainelFazenda
      titulo="Detalhe da fazenda"
      painel={painel}
      operacoes={operacoes}
      podePlantar={pode("plantios:criar")}
      podeColher={pode("plantios:colher")}
      podeRecomendar={pode("fazendas:visualizar") && pode("plantios:listar")}
    />
  );
}
