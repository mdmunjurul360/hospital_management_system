// ============================================================
// auth.service.ts - Register, login (with email code), verify.
// Passwords are hashed with bcrypt. Login is two steps for
// real accounts: email+password, then a 6-digit code emailed
// to the user (hashed in DB, 10-minute expiry, 5 attempts).
// Demo accounts (@carepoint.com, fake emails) skip the code
// step and are labelled demo, so the sales demo stays one-click.
// ============================================================
import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { MailService } from './mail.service';

const CODE_EXPIRY_MINUTES = 10;
const MAX_CODE_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  private isDemoAccount(email: string): boolean {
    return email.toLowerCase().endsWith('@carepoint.com');
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: 'PATIENT',
        patient: {
          create: {
            name: dto.name,
            age: dto.age ?? 0,
            gender: dto.gender ?? 'Other',
            phone: dto.phone,
            bloodGroup: dto.bloodGroup,
            address: dto.address,
            status: 'OUTPATIENT',
          },
        },
      },
    });
    return { otpRequired: false, ...this.buildLoginResponse(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Demo accounts have fake emails, so no code can reach an inbox.
    if (this.isDemoAccount(user.email)) {
      return { otpRequired: false, demo: true, ...this.buildLoginResponse(user) };
    }

    const code = String(randomInt(100000, 1000000));
    const codeHash = await bcrypt.hash(code, 10);
    // Only the newest code stays valid.
    await this.prisma.loginCode.deleteMany({
      where: { userId: user.id, usedAt: null },
    });
    const record = await this.prisma.loginCode.create({
      data: {
        userId: user.id,
        codeHash,
        expiresAt: new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000),
      },
    });
    try {
      await this.mailService.sendLoginCode(user.email, code);
    } catch (err) {
      await this.prisma.loginCode.delete({ where: { id: record.id } }).catch(() => undefined);
      throw err;
    }
    if (process.env.NODE_ENV === 'development') {
      this.logger.log(`[dev only] login code for ${user.email}: ${code}`);
    }
    return {
      otpRequired: true,
      email: user.email,
      expiresInMinutes: CODE_EXPIRY_MINUTES,
      message: 'A 6-digit verification code was sent to your email.',
    };
  }

  async verifyCode(dto: VerifyCodeDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('Invalid code');
    const record = await this.prisma.loginCode.findFirst({
      where: { userId: user.id, usedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) {
      throw new UnauthorizedException('No active code. Please log in again.');
    }
    if (record.expiresAt.getTime() < Date.now()) {
      await this.prisma.loginCode.delete({ where: { id: record.id } });
      throw new UnauthorizedException('Code expired. Please log in again.');
    }
    if (record.attempts >= MAX_CODE_ATTEMPTS) {
      await this.prisma.loginCode.delete({ where: { id: record.id } });
      throw new UnauthorizedException('Too many wrong attempts. Please log in again.');
    }
    const matches = await bcrypt.compare(dto.code, record.codeHash);
    if (!matches) {
      const updated = await this.prisma.loginCode.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      const left = MAX_CODE_ATTEMPTS - updated.attempts;
      throw new UnauthorizedException(
        left > 0 ? `Wrong code. ${left} attempt(s) left.` : 'Too many wrong attempts. Please log in again.',
      );
    }
    await this.prisma.loginCode.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
    return { otpRequired: false, ...this.buildLoginResponse(user) };
  }

  private buildLoginResponse(user: {
    id: number;
    name: string;
    email: string;
    role: string;
  }) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
