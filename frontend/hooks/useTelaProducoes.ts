import { useAuth } from "./useAuth";
import { useListaPaginada } from "./useListaPaginada";
import { useFazendas, useTemporadas } from "./useOpcoesEstacoesAnimais";
import { producoesService } from "@/services/producoes/producoes.service";
import { paraMapa, paraOpcoes } from "@/data/opcoes";
import { opcoesTemporada } from "@/data/temporadas/temporada";

export function useTelaProducoes() {
  const { pode } = useAuth();
  const lista = useListaPaginada(producoesService.listar);
  const fazendas = useFazendas(pode("fazendas:listar"));
  const temporadas = useTemporadas(pode("temporadas:listar"));

  const opcoesFazendas = paraOpcoes(fazendas.dados, (fazenda) => fazenda.nome);
  const opcoesTemporadas = opcoesTemporada(temporadas.dados);

  return {
    lista,
    opcoesFazendas,
    opcoesTemporadas,
    nomesTemporadas: paraMapa(opcoesTemporadas),
    erroOpcoes: fazendas.erro ?? temporadas.erro,
  };
}
