"use client";
import { useParams } from "next/navigation";
import { useColheita } from "@/hooks/useColheita";
import { DetalheColheita } from "@/components/colheitas/DetalheColheita";
export default function PaginaDetalheColheita() {
  const { id } = useParams<{ id: string }>();
  const consulta = useColheita(id);
  return <DetalheColheita consulta={consulta} />;
}
