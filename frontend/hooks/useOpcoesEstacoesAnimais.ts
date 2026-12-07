import { useCarregamento } from "./useCarregamento";
import { listarTodas } from "@/services/listarTodas";
import { estacoesService } from "@/services/estacoes/estacoes.service";
import { temporadasService } from "@/services/temporadas/temporadas.service";
import { turmasService } from "@/services/turmas/turmas.service";
import { fazendasService } from "@/services/fazendas/fazendas.service";
import { especiesService } from "@/services/especies/especies.service";
import type { Estacao } from "@/data/estacoes/estacao";
import type { Temporada } from "@/data/temporadas/temporada";
import type { Turma } from "@/data/turmas/turma";
import type { Fazenda } from "@/data/fazendas/fazenda";
import type { Especie } from "@/data/especies/especie";

const nenhumaEstacao: Estacao[] = [];
const nenhumaTemporada: Temporada[] = [];
const nenhumaTurma: Turma[] = [];
const nenhumaFazenda: Fazenda[] = [];
const nenhumaEspecie: Especie[] = [];

function buscarEstacoes() {
  return listarTodas(estacoesService.listar);
}

function buscarTemporadas() {
  return listarTodas(temporadasService.listar);
}

function buscarTurmas() {
  return listarTodas(turmasService.listar);
}

function buscarFazendas() {
  return listarTodas(fazendasService.listar);
}

function buscarEspecies() {
  return listarTodas(especiesService.listar);
}

export function useEstacoes(ativo = true) {
  return useCarregamento(buscarEstacoes, nenhumaEstacao, ativo);
}

export function useTemporadas(ativo = true) {
  return useCarregamento(buscarTemporadas, nenhumaTemporada, ativo);
}

export function useTurmas(ativo = true) {
  return useCarregamento(buscarTurmas, nenhumaTurma, ativo);
}

export function useFazendas(ativo = true) {
  return useCarregamento(buscarFazendas, nenhumaFazenda, ativo);
}

export function useEspecies(ativo = true) {
  return useCarregamento(buscarEspecies, nenhumaEspecie, ativo);
}
