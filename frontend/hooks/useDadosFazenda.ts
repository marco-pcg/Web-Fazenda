import { useEffect, useState } from "react";
import { fazendasService } from "@/services/fazendas/fazendas.service";
import { culturasService } from "@/services/culturas/culturas.service";
import { plantiosService } from "@/services/plantios/plantios.service";
import { listarTodas } from "@/services/listarTodas";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Cultura } from "@/data/culturas/cultura";
import type { Plantio } from "@/data/plantios/plantio";
import { traduzirErro } from "@/lib/api/erros";
export function useDadosFazenda(
  id?: string,
  usuarioId?: string,
  selecionar = false,
) {
  const [dados, setDados] = useState<{
    fazendas: Fazenda[];
    fazenda: Fazenda | null;
    culturas: Cultura[];
    plantios: Plantio[];
    selecao?: string;
  } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    let ativo = true;
    async function carregar() {
      const fazendas =
        selecionar || !id
          ? (await listarTodas(fazendasService.listar)).filter(
              (f) => !usuarioId || f.usuario_id === usuarioId,
            )
          : [await fazendasService.obter(id)];
      const escolhida = id ? fazendas.find((f) => f.id === id) : fazendas[0];
      const fazenda = escolhida
        ? await fazendasService.obter(escolhida.id)
        : null;
      const [culturas, plantios] = fazenda
        ? await Promise.all([
            listarTodas(culturasService.listar),
            listarTodas(plantiosService.listar, { fazenda_id: fazenda.id }),
          ])
        : [[], []];
      if (ativo) {
        setDados({ fazendas, fazenda, culturas, plantios, selecao: id });
        setErro(null);
      }
    }
    carregar().catch((e) => {
      if (ativo) setErro(traduzirErro(e).mensagem);
    });
    return () => {
      ativo = false;
    };
  }, [id, usuarioId, selecionar, versao]);
  return {
    dados: dados?.selecao === id ? dados : null,
    erro,
    carregando: (!dados || dados.selecao !== id) && !erro,
    recarregar: () => setVersao((v) => v + 1),
  };
}
