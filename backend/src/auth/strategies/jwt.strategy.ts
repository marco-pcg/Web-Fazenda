import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsuariosRepository } from '../../usuarios/usuarios.repository';

type PayloadToken = {
  sub: string;
  email: string;
  perfil: string;
  permissoes: string[];
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usuariosRepository: UsuariosRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET as string,
    });
  }

  async validate(payload: PayloadToken) {
    const usuario: unknown = await this.usuariosRepository.findById(
      payload.sub,
    );
    if (!usuario) {
      throw new UnauthorizedException(
        'Usuário da sessão não existe mais. Faça login novamente.',
      );
    }

    return {
      id: payload.sub,
      email: payload.email,
      perfil: payload.perfil,
      permissoes: payload.permissoes,
    };
  }
}
