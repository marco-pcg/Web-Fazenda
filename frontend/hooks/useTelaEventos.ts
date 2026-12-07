import { useListaPaginada } from "./useListaPaginada";
import { useModal } from "./useModal";
import { useMutacao } from "./useMutacao";
import { useTemporadas } from "./useOpcoesEstacoesAnimais";
import { eventosService } from "@/services/eventos/eventos.service";
import { paraMapa } from "@/data/opcoes";
import { opcoesTemporada } from "@/data/temporadas/temporada";
import type { Evento, EventoPayload } from "@/data/eventos/evento";

export function useTelaEventos() {
  const lista = useListaPaginada(eventosService.listar);
  const temporadas = useTemporadas();
  const formulario = useModal();
  const confirmacao = useModal<Evento>();
  const salvar = useMutacao((dados: EventoPayload) => eventosService.criar(dados));
  const encerrar = useMutacao(
    (evento: Evento) => eventosService.encerrar(evento.id),
    "Evento encerrado e efeito revertido",
  );

  const opcoesTemporadas = opcoesTemporada(temporadas.dados);
  const temporadasAtivas = opcoesTemporada(
    temporadas.dados.filter((temporada) => temporada.status === "ATIVA"),
  );

  function abrirFormulario() {
    temporadas.recarregar();
    formulario.abrir();
  }

  async function aoSalvar(dados: EventoPayload) {
    if (await salvar.executar(dados)) {
      formulario.fechar();
      lista.recarregar();
    }
  }

  async function aoEncerrar() {
    if (confirmacao.item && (await encerrar.executar(confirmacao.item))) {
      confirmacao.fechar();
      lista.recarregar();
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
    encerrar,
    opcoesTemporadas,
    temporadasAtivas,
    nomesTemporadas: paraMapa(opcoesTemporadas),
    erroOpcoes: temporadas.erro,
    abrirFormulario,
    aoSalvar,
    aoEncerrar,
    fecharFormulario,
  };
}
