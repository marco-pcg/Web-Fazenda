import { Injectable } from '@nestjs/common';
import type { Knex } from 'knex';
import { database } from '../db/knex-connection';
import type {
  CulturaCandidata,
  RecomendacaoPlantio,
} from './planejamento.regras';

export interface UsuarioPlanejamento {
  id: string;
  perfil: string;
}

interface ContextoTalhao {
  area: number;
  status: string;
  aguaDisponivel: number;
  estacaoAtual: string;
  temporadaAtual: number;
}

export interface PlanoPlantio {
  id: string;
  talhaoId: string;
  temporada: number;
  estacao: string;
  recomendacao: RecomendacaoPlantio;
  criadoEm: Date;
}

@Injectable()
export class PlanosPlantioRepository {
  buscarTalhao(talhaoId: string, usuario: UsuarioPlanejamento, trx: Knex) {
    return this.talhoesAcessiveis(usuario, trx)
      .where('talhoes.id', talhaoId)
      .first<ContextoTalhao>(
        'talhoes.area',
        'talhoes.status',
        'fazendas.agua_disponivel as aguaDisponivel',
        'fazendas.estacao_atual as estacaoAtual',
        'fazendas.temporada_atual as temporadaAtual',
      );
  }

  listarCandidatas(talhaoId: string, contexto: ContextoTalhao, trx: Knex) {
    const plantioAnterior = trx('plantios')
      .select(trx.raw('1'))
      .where({ talhao_id: talhaoId, temporada: contexto.temporadaAtual - 1 })
      .where('plantios.cultura_id', trx.ref('culturas.id'));

    return trx('culturas')
      .whereRaw('? = ANY(??)', [contexto.estacaoAtual, 'culturas.estacoes'])
      .select<CulturaCandidata[]>(
        'culturas.id',
        'culturas.nome',
        'culturas.area_por_unidade as areaPorUnidade',
        'culturas.agua_por_unidade as aguaPorUnidade',
        'culturas.valor_por_unidade as valorPorUnidade',
        trx.raw('exists (?) as ??', [plantioAnterior, 'penalidadeRotacao']),
      )
      .orderBy('culturas.id');
  }

  async salvar(dados: Omit<PlanoPlantio, 'id' | 'criadoEm'>, trx: Knex) {
    const [plano] = await trx<PlanoPlantio>('planos_plantio')
      .insert(dados)
      .returning('*');
    return plano;
  }

  buscarPlano(id: string, usuario: UsuarioPlanejamento) {
    return this.talhoesAcessiveis(usuario, database)
      .join('planos_plantio', 'planos_plantio.talhaoId', 'talhoes.id')
      .where('planos_plantio.id', id)
      .first<PlanoPlantio>('planos_plantio.*');
  }

  private talhoesAcessiveis(usuario: UsuarioPlanejamento, trx: Knex) {
    const query = trx('talhoes').join(
      'fazendas',
      'fazendas.id',
      'talhoes.fazenda_id',
    );

    switch (usuario.perfil) {
      case 'admin':
        return query;
      case 'aluno':
        return query.where('fazendas.usuario_id', usuario.id);
      case 'professor':
        return query
          .join('turmas', 'turmas.id', 'fazendas.turma_id')
          .where('turmas.professor_id', usuario.id);
      default:
        return query.whereRaw('false');
    }
  }
}
