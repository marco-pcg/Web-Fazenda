import { useState } from "react";
import { useModal } from "./useModal";
import { useMutacao } from "./useMutacao";
import { plantiosService } from "@/services/plantios/plantios.service";
import { planosPlantioService } from "@/services/planos-plantio/planos-plantio.service";
import type { Talhao } from "@/data/talhoes/talhao";
import type { Plantio, PlantioPayload } from "@/data/plantios/plantio";
import type { Recomendacao } from "@/data/planos-plantio/plano";
export function useOperacoesPlantio(recarregar: () => void) {
  const formulario = useModal<Talhao>();
  const confirmacao = useModal<Plantio>();
  const [aviso, setAviso] = useState("");
  const [recomendacao, setRecomendacao] = useState<Recomendacao | null>(null);
  const salvar = useMutacao(async (d: PlantioPayload) => {
    const r = await plantiosService.criar(d);
    setAviso(r.dados.aviso ?? "");
    return r;
  });
  const colher = useMutacao(
    (p: Plantio) => plantiosService.colher(p.id),
    "Colheita registrada",
  );
  const recomendar = useMutacao(async (id: string) => {
    const r = await planosPlantioService.recomendar(id);
    setRecomendacao(r.dados.recomendacao);
    return r;
  }, "Recomendação calculada");
  function abrir(t: Talhao) {
    salvar.limparErro();
    recomendar.limparErro();
    setRecomendacao(null);
    formulario.abrir(t);
  }
  function oferecerColheita(p: Plantio) {
    colher.limparErro();
    confirmacao.abrir(p);
  }
  async function aoSalvar(d: PlantioPayload) {
    if (await salvar.executar(d)) {
      formulario.fechar();
      recarregar();
    }
  }
  async function aoColher() {
    if (confirmacao.item && (await colher.executar(confirmacao.item))) {
      confirmacao.fechar();
      recarregar();
    }
  }
  return {
    formulario,
    confirmacao,
    aviso,
    recomendacao,
    salvar,
    colher,
    recomendar,
    abrir,
    oferecerColheita,
    aoSalvar,
    aoColher,
  };
}
