import { useEffect, useState } from "react";
import { useListaPaginada } from "./useListaPaginada";
import { useModal } from "./useModal";
import { useMutacao } from "./useMutacao";
import { useOperacoesPlantio } from "./useOperacoesPlantio";
import { plantiosService } from "@/services/plantios/plantios.service";
import { culturasService } from "@/services/culturas/culturas.service";
import { fazendasService } from "@/services/fazendas/fazendas.service";
import { talhoesService } from "@/services/talhoes/talhoes.service";
import { listarTodas } from "@/services/listarTodas";
import type { Talhao } from "@/data/talhoes/talhao";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Cultura } from "@/data/culturas/cultura";
import type { Plantio } from "@/data/plantios/plantio";
import { traduzirErro } from "@/lib/api/erros";
export function useTelaPlantios(podeCriar: boolean) {
  const lista = useListaPaginada(plantiosService.listar);
  const [versao, setVersao] = useState(0);
  const operacoes = useOperacoesPlantio(() => {
    lista.recarregar();
    setVersao((v) => v + 1);
  });
  const escolher = useModal();
  const [talhoes, setTalhoes] = useState<Talhao[]>([]);
  const [erroOpcoes, setErroOpcoes] = useState<string | null>(null);
  const [contexto, setContexto] = useState<{
    fazenda: Fazenda;
    culturas: Cultura[];
    plantios: Plantio[];
  } | null>(null);
  useEffect(() => {
    if (!podeCriar) return;
    let ativo = true;
    listarTodas(talhoesService.listar, { status: "livre" })
      .then((t) => {
        if (ativo) {
          setTalhoes(t);
          setErroOpcoes(null);
        }
      })
      .catch((e) => {
        if (ativo) setErroOpcoes(traduzirErro(e).mensagem);
      });
    return () => {
      ativo = false;
    };
  }, [podeCriar, versao]);
  const preparar = useMutacao(async (id: string) => {
    const talhao = await talhoesService.obter(id);
    const [fazenda, culturas, plantios] = await Promise.all([
      fazendasService.obter(talhao.fazenda_id),
      listarTodas(culturasService.listar),
      listarTodas(plantiosService.listar, { fazenda_id: talhao.fazenda_id }),
    ]);
    setContexto({ fazenda, culturas, plantios });
    escolher.fechar();
    operacoes.abrir(talhao);
    return { status: 200 };
  });
  async function abrirColheita(p: Plantio) {
    try {
      const fazenda = await fazendasService.obter(p.fazenda_id!);
      const cultura = await culturasService.obter(p.cultura_id);
      setContexto({ fazenda, culturas: [cultura], plantios: [p] });
      operacoes.oferecerColheita(p);
      setErroOpcoes(null);
    } catch (e) {
      setErroOpcoes(traduzirErro(e).mensagem);
    }
  }
  return {
    lista,
    operacoes,
    escolher,
    talhoes,
    erroOpcoes,
    contexto,
    preparar,
    abrirColheita,
  };
}
