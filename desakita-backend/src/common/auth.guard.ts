import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DbService } from '../db/db.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private db: DbService) {}

  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      throw new UnauthorizedException('Token tidak ada, silakan login dulu.');
    }

    try {
      const payload = this.jwt.verify(token);
      const user = this.db.findUser(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User tidak ditemukan.');
      }
      req.user = user;
      return true;
    } catch {
      throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa.');
    }
  }
}
