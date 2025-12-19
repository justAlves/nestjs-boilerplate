import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Unauthorized } from '../utils/exceptions';
import { ErrorCodes } from '../constants/exception.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required?.length) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = req.user;

    const roles: string[] = user?.roles ?? [];

    const ok = required.some((r) => roles.includes(r));
    if (!ok) throw new Unauthorized(ErrorCodes.ROLE_NOT_ALLOWED);
    return ok;
  }
}
