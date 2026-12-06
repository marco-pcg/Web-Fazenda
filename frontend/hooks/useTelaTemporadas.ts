import { useAuth } from "./useAuth";
import { useListaPaginada } from "./useListaPaginada";
import { useModal } from "./useModal";
import { useMutacao } from "./useMutacao";
import { useEstacoes, useTurmas } from "./useOpcoesEstacoesAnimais";
import { temporadasService } from "@/services/temporadas/temporadas.service";
import { nomeDaEstacao } from "@/data/estacoes/estacao";
import { opcoesTurma } from "@/data/turmas/turma";
import { paraMapa, paraOpcoes } from "@/data/opcoes";
import { paraTemporadaPayload, type Temporada } from "@/data/temporadas/temporada";
import type { Valores } from "@/data/formulario";

export function useTelaTemporadas() {
  const { pode } = useAuth();
  const lista = useListaPaginada(temporadasService.listar);
  const turmas = useTurmas(pode("turmas:listar"));
  const estacoes = useEstacoes(pode("estacoes:listar"));
  const formulario = useModal();
  const confirmacao = useModal<Temporada>();
  const salvar = useMutacao((valores: Valores) =>
    temporadasService.criar(paraTemporadaPayload(valores)),
  );
  const avancar = useMutacao(
    (temporada: Temporada) => temporadasService.avancar(temporada.id),
    "Avanço iniciado: a temporada está sendo processada",
  );

  const opcoesTurmas = opcoesTurma(turmas.dados);
  const opcoesEstacoes = paraOpcoes(
    [...estacoes.dados].sort((a, b) => a.ordem - b.ordem),
    (estacao) => nomeDaEstacao(estacao.nome),
  );

  async function aoSalvar(valores: Valores) {
    if (await salvar.executar(valores)) {
      formulario.fechar();
      lista.recarregar();
    }
  }

  async function aoAvancar() {
    if (confirmacao.item && (await avancar.executar(confirmacao.item))) {
      confirmacao.fechar();
      lista.recarregar();
    }
  }

  function fecharFormulario() {
    formulario.fechar();
    salvar.limparErro();
  }

  function fecharConfirmacao() {
    confirmacao.fechar();
    avancar.limparErro();
  }

  return {
    lista,
    formulario,
    confirmacao,
    salvar,
    avancar,
    opcoesTurmas,
    opcoesEstacoes,
    nomesTurmas: paraMapa(opcoesTurmas),
    nomesEstacoes: paraMapa(opcoesEstacoes),
    erroOpcoes: turmas.erro ?? estacoes.erro,
    aoSalvar,
    aoAvancar,
    fecharFormulario,
    fecharConfirmacao,
  };
}
