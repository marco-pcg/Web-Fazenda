import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from '../../auth/strategies/jwt.strategy';
import { UsuariosRepository } from '../../usuarios/usuarios.repository';

describe('JwtStrategy', () => {
  const usuariosRepository = { findById: jest.fn() };
  const payload = {
    sub: 'usuario-1',
    email: 'ana@webfarm.com',
    perfil: 'aluno',
    permissoes: ['rebanhos:listar'],
  };
  let strategy: JwtStrategy;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'segredo-de-teste';
    strategy = new JwtStrategy(
      usuariosRepository as unknown as UsuariosRepository,
    );
  });

  it('devolve o usuário da sessão quando ele existe', async () => {
    usuariosRepository.findById.mockResolvedValue({ id: 'usuario-1' });

    await expect(strategy.validate(payload)).resolves.toEqual({
      id: 'usuario-1',
      email: 'ana@webfarm.com',
      perfil: 'aluno',
      permissoes: ['rebanhos:listar'],
    });
    expect(usuariosRepository.findById).toHaveBeenCalledWith('usuario-1');
  });

  it('recusa token de usuário que não existe mais', async () => {
    usuariosRepository.findById.mockResolvedValue(undefined);

    await expect(strategy.validate(payload)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
