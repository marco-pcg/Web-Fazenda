import { useState } from "react";
import { useAuth } from "./useAuth";
import { useListaPaginada } from "./useListaPaginada";
import { useModal } from "./useModal";
import { useMutacao } from "./useMutacao";
import { useEspecies, useFazendas } from "./useOpcoesEstacoesAnimais";
import { useRacaoDasFazendas } from "./useRacaoDasFazendas";
import { rebanhosService } from "@/services/rebanhos/rebanhos.service";
import { paraMapa, paraOpcoes } from "@/data/opcoes";
import {
  mensagemErroAlimentar,
  paraRebanhoPayload,
  type Rebanho,
} from "@/data/rebanhos/rebanho";
import type { Valores } from "@/data/formulario";

export function useTelaRebanhos() {
  const { pode } = useAuth();
  const lista = useListaPaginada(rebanhosService.listar);
  const fazendas = useFazendas(pode("fazendas:listar"));
  const especies = useEspecies(pode("especies:listar"));
  const racao = useRacaoDasFazendas(
    lista.itens.map((rebanho) => rebanho.fazendaId),
    pode("mercado:consultar"),
  );
  const formulario = useModal();
  const confirmacao = useModal<Rebanho>();
  const [ultimoAlimentado, setUltimoAlimentado] = useState<string | null>(null);
  const salvar = useMutacao((valores: Valores) =>
    rebanhosService.criar(paraRebanhoPayload(valores)),
  );
  const alimentar = useMutacao(
    (rebanho: Rebanho) => rebanhosService.alimentar(rebanho.id),
    "Rebanho alimentado",
  );

  const opcoesFazendas = paraOpcoes(fazendas.dados, (fazenda) => fazenda.nome);
  const opcoesEspecies = paraOpcoes(
    especies.dados.filter((especie) => especie.ativo),
    (especie) => especie.nome,
  );
  const opcoesTodasEspecies = paraOpcoes(especies.dados, (especie) => especie.nome);
  const nomesFazendas = paraMapa(opcoesFazendas);

  function especieDe(rebanho: Rebanho) {
    return especies.dados.find((especie) => especie.id === rebanho.especieId);
  }

  function erroDe(rebanho: Rebanho) {
    if (!alimentar.erro || ultimoAlimentado !== rebanho.id) return undefined;
    return mensagemErroAlimentar(alimentar.erro);
  }

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
    }
  }

  async function aoAlimentar() {
    const rebanho = confirmacao.item;
    if (!rebanho) return;
    setUltimoAlimentado(rebanho.id);
    const alimentou = await alimentar.executar(rebanho);
    confirmacao.fechar();
    if (alimentou) {
      lista.recarregar();
      racao.recarregar();
    }
  }

  function fecharFormulario() {
    formulario.fechar();
    salvar.limparErro();
  }

  return {
    lista,
    formulario,
    confirmacao,
    salvar,
    alimentar,
    racao: racao.racao,
    opcoesFazendas,
    opcoesEspecies,
    opcoesTodasEspecies,
    nomesFazendas,
    erroOpcoes: fazendas.erro ?? especies.erro,
    especieDe,
    erroDe,
    aoSalvar,
    aoAlimentar,
    fecharFormulario,
  };
}
