import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { Unauthorized } from '../utils/exceptions';
import { ErrorCodes } from '../constants/exception.enum';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    // err = erro interno do passport
    // info = motivo do JWT (expirado, inválido etc.)
    if (err) {
      throw new Unauthorized(ErrorCodes.TOKEN_INVALID);
    }

    if (!user) {
      throw new Unauthorized(ErrorCodes.TOKEN_INVALID);
    }

    return user;
  }
}
