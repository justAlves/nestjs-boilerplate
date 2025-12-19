import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMS_KEY } from '../decorators/permissions.decorator';
import { ErrorCodes } from '../constants/exception.enum';
import { Unauthorized } from '../utils/exceptions';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<string[]>(PERMS_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required?.length) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = req.user;

    const perms: string[] = user?.permissions ?? [];
    const ok = required.every((p) => perms.includes(p));
    if (!ok) throw new Unauthorized(ErrorCodes.ROLE_NOT_ALLOWED);
    return ok;
  }
}
