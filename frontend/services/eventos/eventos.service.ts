import { api, type RespostaApi } from "@/lib/api/client";
import { normalizarPagina, type ParametrosLista, type RespostaLista } from "@/data/paginacao";
import {
  paraEvento,
  type Evento,
  type EventoApi,
  type EventoPayload,
} from "@/data/eventos/evento";

async function listar(params: ParametrosLista) {
  const resposta = await api.get<RespostaLista<EventoApi>>("/eventos", { params });
  const pagina = normalizarPagina(resposta.data, params.page, params.limit);
  return { ...pagina, itens: pagina.itens.map(paraEvento) };
}

async function criar(dados: EventoPayload): Promise<RespostaApi<Evento>> {
  const resposta = await api.post<EventoApi>("/eventos", dados);
  return { status: resposta.status, dados: paraEvento(resposta.data) };
}

async function encerrar(id: string): Promise<RespostaApi<Evento>> {
  const resposta = await api.delete<EventoApi>(`/eventos/${id}`);
  return { status: resposta.status, dados: paraEvento(resposta.data) };
}

export const eventosService = { listar, criar, encerrar };
