// ============================================================
// auth.service.ts - The business logic for register & login.
// Passwords are NEVER stored as plain text. We hash them with
// bcrypt before saving, and compare hashes at login time.
// After a successful login we return a JWT token that the
// frontend sends with every future request.
// ============================================================
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // Public registration always creates a PATIENT account.
  // (Doctor/Admin/Owner accounts are created by the admin or seed.)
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
        // Create the linked patient profile at the same time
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

    return this.buildLoginResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.buildLoginResponse(user);
  }

  // Helper: create the JWT token + safe user info to send back.
  private buildLoginResponse(user: {
    id: number;
    name: string;
    email: string;
    role: string;
  }) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
