"use client";
import { CadastroFazenda } from "@/components/fazendas/CadastroFazenda";
import {
  colunasTalhoes,
  filtrosTalhoes,
} from "@/components/talhoes/colunasTalhoes";
import {
  camposTalhao,
  paraTalhaoPayload,
  paraValoresTalhao,
} from "@/data/talhoes/talhao";
import { talhoesService } from "@/services/talhoes/talhoes.service";
import { useCadastroFazenda } from "@/hooks/useCadastroFazenda";
import { useAuth } from "@/hooks/useAuth";
const servico = {
  ...talhoesService,
  criar: (v: import("@/data/formulario").Valores) =>
    talhoesService.criar(paraTalhaoPayload(v)),
  editar: (id: string, v: import("@/data/formulario").Valores) =>
    talhoesService.editar(
      id,
      (({ codigo, area }) => ({ codigo, area }))(paraTalhaoPayload(v)),
    ),
};
export default function PaginaTalhoes() {
  const { pode } = useAuth();
  const cadastro = useCadastroFazenda(servico, camposTalhao);
  const campos = cadastro.formulario.item
    ? camposTalhao.filter((c) => c.nome !== "fazenda_id")
    : camposTalhao;
  return (
    <CadastroFazenda
      titulo="Talhões"
      cadastro={cadastro}
      campos={campos}
      colunas={colunasTalhoes}
      filtros={filtrosTalhoes}
      paraValores={paraValoresTalhao}
      criar={pode("talhoes:criar")}
      editar={pode("talhoes:editar")}
      deletar={pode("talhoes:deletar")}
    />
  );
}
