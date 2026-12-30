import { Body, Controller, Get, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { RequestWithUser } from '../common/request';
import { AuthService, LoginInput, RegisterInput, UpdateProfileInput } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  login(@Body() body: LoginInput) {
    return this.authService.login(body);
  }

  @Post('register')
  register(@Body() body: RegisterInput) {
    return this.authService.register(body);
  }

  @UseGuards(AuthGuard)
  @Get('me')
  me(@Req() req: RequestWithUser) {
    return this.authService.me(req.user);
  }

  @UseGuards(AuthGuard)
  @Patch('profile')
  updateProfile(@Req() req: RequestWithUser, @Body() body: UpdateProfileInput) {
    return this.authService.updateProfile(req.user, body);
  }
}
