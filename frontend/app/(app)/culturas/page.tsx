"use client";
import { CadastroFazenda } from "@/components/fazendas/CadastroFazenda";
import {
  colunasCulturas,
  filtrosCulturas,
} from "@/components/culturas/colunasCulturas";
import {
  camposCultura,
  paraCulturaPayload,
  paraValoresCultura,
} from "@/data/culturas/cultura";
import { culturasService } from "@/services/culturas/culturas.service";
import { useCadastroFazenda } from "@/hooks/useCadastroFazenda";
import { useAuth } from "@/hooks/useAuth";
const servico = {
  ...culturasService,
  criar: (v: import("@/data/formulario").Valores) =>
    culturasService.criar(paraCulturaPayload(v)),
  editar: (id: string, v: import("@/data/formulario").Valores) =>
    culturasService.editar(id, paraCulturaPayload(v)),
};
export default function PaginaCulturas() {
  const { pode } = useAuth();
  const cadastro = useCadastroFazenda(servico, camposCultura);
  const campos = camposCultura;
  return (
    <CadastroFazenda
      titulo="Culturas"
      cadastro={cadastro}
      campos={campos}
      colunas={colunasCulturas}
      filtros={filtrosCulturas}
      paraValores={paraValoresCultura}
      criar={pode("culturas:criar")}
      editar={pode("culturas:editar")}
      deletar={pode("culturas:deletar")}
    />
  );
}
