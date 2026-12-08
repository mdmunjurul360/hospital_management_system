// ============================================================
// doctors.service.ts - Logic for doctor management.
// create() makes TWO records: a User (for login) and a Doctor
// (professional info), linked together.
// ============================================================
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDoctorDto, UpdateDoctorDto } from './dto';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  // List all doctors with their user info (name, email)
  findAll() {
    return this.prisma.doctor.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async create(dto: CreateDoctorDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    return this.prisma.doctor.create({
      data: {
        department: dto.department,
        specialization: dto.specialization,
        qualification: dto.qualification,
        consultationFee: dto.consultationFee ?? 800,
        phone: dto.phone,
        user: {
          create: {
            name: dto.name,
            email: dto.email,
            passwordHash,
            role: 'DOCTOR',
          },
        },
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async update(id: number, dto: UpdateDoctorDto) {
    const doctor = await this.findOne(id);

    // Update the User part (name/email) if provided
    if (dto.name || dto.email) {
      await this.prisma.user.update({
        where: { id: doctor.userId },
        data: { name: dto.name, email: dto.email },
      });
    }

    return this.prisma.doctor.update({
      where: { id },
      data: {
        department: dto.department,
        specialization: dto.specialization,
        qualification: dto.qualification,
        consultationFee: dto.consultationFee,
        phone: dto.phone,
        isActive: dto.isActive,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async remove(id: number) {
    const doctor = await this.findOne(id);
    // Delete doctor profile first, then the login account
    await this.prisma.doctor.delete({ where: { id } });
    await this.prisma.user.delete({ where: { id: doctor.userId } });
    return { message: 'Doctor deleted' };
  }
}
