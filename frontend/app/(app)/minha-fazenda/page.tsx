"use client";
import { useState } from "react";
import { PainelFazenda } from "@/components/fazendas/PainelFazenda";
import { useDadosFazenda } from "@/hooks/useDadosFazenda";
import { useOperacoesPlantio } from "@/hooks/useOperacoesPlantio";
import { useAuth } from "@/hooks/useAuth";
export default function MinhaFazenda() {
  const { pode, usuario } = useAuth();
  const [id, setId] = useState<string>();
  const painel = useDadosFazenda(
    id,
    usuario?.perfil === "aluno" ? usuario.sub : undefined,
    true,
  );
  const operacoes = useOperacoesPlantio(painel.recarregar);
  return (
    <PainelFazenda
      key={id ?? "inicial"}
      titulo="Minha Fazenda"
      painel={painel}
      operacoes={operacoes}
      onSelecionar={setId}
      podePlantar={pode("plantios:criar")}
      podeColher={pode("plantios:colher")}
      podeRecomendar={pode("fazendas:visualizar") && pode("plantios:listar")}
    />
  );
}
