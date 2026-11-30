import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { database } from '../src/db/knex-connection';

const integration =
  process.env.RUN_POSTGRES_INTEGRATION === '1' ? describe : describe.skip;
integration('Planejamento de plantio HTTP/PostgreSQL', () => {
  let app: INestApplication;
  const userId = randomUUID(),
    farmId = randomUUID(),
    plotId = randomUUID(),
    cultureId = randomUUID(),
    profileId = randomUUID();
  let token: string, otherToken: string, planId: string;
  beforeAll(async () => {
    await database.migrate.latest({
      directory: resolve(__dirname, '../src/db/migrations'),
    });
    await database('perfis').insert({
      id: profileId,
      nome: `plan-${profileId}`,
    });
    await database('usuarios').insert({
      id: userId,
      nome: 'Teste',
      email: `${userId}@example.test`,
      senha: 'not-a-real-password',
      perfil_id: profileId,
    });
    await database('fazendas').insert({
      id: farmId,
      usuario_id: userId,
      nome: 'Teste',
      agua_total: 12,
      agua_disponivel: 12,
      estacao_atual: 'primavera',
      temporada_atual: 1,
    });
    await database('talhoes').insert({
      id: plotId,
      fazenda_id: farmId,
      codigo: 'PLAN',
      area: 12,
      status: 'livre',
    });
    await database('culturas').insert({
      id: cultureId,
      nome: `Milho-${cultureId}`,
      estacoes: ['primavera'],
      area_por_unidade: 2,
      agua_por_unidade: 3,
      dias_crescimento: 10,
      rendimento_por_unidade: 5,
      valor_por_unidade: 10,
    });
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    await app.init();
    const jwt = new JwtService({ secret: process.env.JWT_SECRET });
    token = jwt.sign({
      sub: userId,
      email: `${userId}@example.test`,
      perfil: 'aluno',
      permissoes: ['fazendas:visualizar', 'plantios:listar'],
    });
    otherToken = jwt.sign({
      sub: randomUUID(),
      perfil: 'aluno',
      permissoes: ['fazendas:visualizar', 'plantios:listar'],
    });
  }, 30000);
  afterAll(async () => {
    if (app) await app.close();
    await database('planos_plantio').where({ talhaoId: plotId }).delete();
    await database('talhoes').where({ id: plotId }).delete();
    await database('fazendas').where({ id: farmId }).delete();
    await database('culturas').where({ id: cultureId }).delete();
    await database('usuarios').where({ id: userId }).delete();
    await database('perfis').where({ id: profileId }).delete();
    await database.destroy();
  });
  it('exige autenticação', async () => {
    await request(app.getHttpServer())
      .post(`/desafios-otimizacao/planos-plantio/talhoes/${plotId}`)
      .expect(401);
  });
  it('salva a recomendação sem plantar nem reservar água', async () => {
    const response = await request(app.getHttpServer())
      .post(`/desafios-otimizacao/planos-plantio/talhoes/${plotId}`)
      .auth(token, { type: 'bearer' })
      .expect(201);
    planId = response.body.id;
    expect(response.body.recomendacao).toMatchObject({
      culturaId: cultureId,
      quantidade: 4,
      aguaUsada: 12,
      valorEstimado: 40,
    });
    expect(
      (await database('fazendas').where({ id: farmId }).first())
        .agua_disponivel,
    ).toBe(12);
    expect(
      await database('plantios').where({ talhao_id: plotId }),
    ).toHaveLength(0);
  });
  it('recupera o plano original mesmo depois de alterar o preço da cultura', async () => {
    await database('culturas')
      .where({ id: cultureId })
      .update({ valor_por_unidade: 999 });
    const response = await request(app.getHttpServer())
      .get(`/desafios-otimizacao/planos-plantio/${planId}`)
      .auth(token, { type: 'bearer' })
      .expect(200);
    expect(response.body.recomendacao.valorEstimado).toBe(40);
  });
  it('não expõe planos ou talhões de outro aluno', async () => {
    await request(app.getHttpServer())
      .get(`/desafios-otimizacao/planos-plantio/${planId}`)
      .auth(otherToken, { type: 'bearer' })
      .expect(404);
    await request(app.getHttpServer())
      .post(`/desafios-otimizacao/planos-plantio/talhoes/${plotId}`)
      .auth(otherToken, { type: 'bearer' })
      .expect(404);
  });
  it('recusa um talhão ocupado', async () => {
    await database('talhoes')
      .where({ id: plotId })
      .update({ status: 'plantado' });
    await request(app.getHttpServer())
      .post(`/desafios-otimizacao/planos-plantio/talhoes/${plotId}`)
      .auth(token, { type: 'bearer' })
      .expect(409);
  });
});
