"use client";
import { ListaPlantios } from "@/components/plantios/ListaPlantios";
import { useTelaPlantios } from "@/hooks/useTelaPlantios";
import { useAuth } from "@/hooks/useAuth";
export default function PaginaPlantios() {
  const { pode } = useAuth();
  const tela = useTelaPlantios(pode("plantios:criar"));
  return (
    <ListaPlantios
      tela={tela}
      podeCriar={pode("plantios:criar")}
      podeColher={pode("plantios:colher")}
      podeRecomendar={pode("fazendas:visualizar") && pode("plantios:listar")}
    />
  );
}
