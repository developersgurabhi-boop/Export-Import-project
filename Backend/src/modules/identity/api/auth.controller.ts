import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Authenticated, CurrentAuth, Public } from '../../../platform/authorization/decorators';
import type { AuthContext } from '../../../platform/authorization/auth-context';
import { ZodValidationPipe } from '../../../platform/validation/zod-validation.pipe';
import type { LoginInput } from '../application/identity.inputs';
import { AuthService } from '../application/auth.service';
import { loginSchema } from './identity.schemas';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  login(@Body(new ZodValidationPipe(loginSchema)) body: LoginInput) {
    return this.auth.login(body);
  }

  @Get('me')
  @Authenticated()
  me(@CurrentAuth() auth: AuthContext) {
    return this.auth.me(auth);
  }
}
