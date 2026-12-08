// ============================================================
// auth.controller.ts - HTTP routes for authentication.
//   POST /auth/register  -> create a patient account
//   POST /auth/login     -> log in, receive JWT token
//   GET  /auth/me        -> who am I? (needs a valid token)
// ============================================================
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private prisma: PrismaService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('verify-code')
  verifyCode(@Body() dto: VerifyCodeDto) {
    return this.authService.verifyCode(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() currentUser: { id: number }) {
    const user = await this.prisma.user.findUnique({
      where: { id: currentUser.id },
      include: { doctor: true, patient: true },
    });
    if (!user) return null;
    // Never send the password hash to the frontend
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }
}
