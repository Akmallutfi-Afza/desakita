import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Kalau tidak ada @Roles, berarti semua user yang sudah login boleh akses
    if (!roles || roles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ForbiddenException('Anda tidak punya akses untuk aksi ini.');
    }
    return true;
  }
}
