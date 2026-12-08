// ============================================================
// prescriptions.controller.ts - Routes for prescriptions.
//   POST /prescriptions       -> write prescription (DOCTOR)
//   GET  /prescriptions/mine  -> mine (DOCTOR: written by me,
//                                PATIENT: given to me)
// ============================================================
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('prescriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PrescriptionsController {
  constructor(
    private prescriptionsService: PrescriptionsService,
    private prisma: PrismaService,
  ) {}

  @Post()
  @Roles('DOCTOR')
  async create(
    @CurrentUser() user: { id: number },
    @Body() dto: CreatePrescriptionDto,
  ) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId: user.id },
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    return this.prescriptionsService.create(doctor.id, dto);
  }

  @Get('mine')
  @Roles('DOCTOR', 'PATIENT')
  async findMine(@CurrentUser() user: { id: number; role: string }) {
    if (user.role === 'DOCTOR') {
      const doctor = await this.prisma.doctor.findUnique({
        where: { userId: user.id },
      });
      if (!doctor) throw new NotFoundException('Doctor profile not found');
      return this.prescriptionsService.findByDoctor(doctor.id);
    }
    const patient = await this.prisma.patient.findUnique({
      where: { userId: user.id },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.prescriptionsService.findByPatient(patient.id);
  }
}
