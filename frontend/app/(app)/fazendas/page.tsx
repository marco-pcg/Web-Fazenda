"use client";
import { CadastroFazenda } from "@/components/fazendas/CadastroFazenda";
import {
  colunasFazendas,
  filtrosFazendas,
} from "@/components/fazendas/colunasFazendas";
import {
  camposFazenda,
  paraFazendaPayload,
  paraValoresFazenda,
} from "@/data/fazendas/fazenda";
import { fazendasService } from "@/services/fazendas/fazendas.service";
import { useCadastroFazenda } from "@/hooks/useCadastroFazenda";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
const servico = {
  ...fazendasService,
  criar: (v: import("@/data/formulario").Valores) =>
    fazendasService.criar(paraFazendaPayload(v)),
  editar: (id: string, v: import("@/data/formulario").Valores) =>
    fazendasService.editar(id, paraFazendaPayload(v)),
};
export default function PaginaFazendas() {
  const { pode } = useAuth();
  const router = useRouter();
  const cadastro = useCadastroFazenda(servico, camposFazenda);
  const campos = camposFazenda;
  return (
    <CadastroFazenda
      titulo="Fazendas"
      cadastro={cadastro}
      campos={campos}
      colunas={colunasFazendas}
      filtros={filtrosFazendas}
      paraValores={paraValoresFazenda}
      criar={pode("fazendas:criar")}
      editar={pode("fazendas:editar")}
      deletar={pode("fazendas:deletar")}
      onVer={
        pode("fazendas:visualizar")
          ? (f) => router.push(`/fazendas/${f.id}`)
          : undefined
      }
    />
  );
}
