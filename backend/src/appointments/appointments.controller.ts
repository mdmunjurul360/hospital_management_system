// ============================================================
// appointments.controller.ts - Routes for appointments.
//   POST  /appointments            -> book serial (PATIENT)
//   GET   /appointments/mine       -> my appointments (PATIENT)
//   GET   /appointments/today      -> today's list (DOCTOR)
//   GET   /appointments            -> all (ADMIN, OWNER)
//   PATCH /appointments/:id/status -> change status (ADMIN, DOCTOR)
// ============================================================
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(
    private appointmentsService: AppointmentsService,
    private prisma: PrismaService,
  ) {}

  @Post()
  @Roles('PATIENT')
  async book(
    @CurrentUser() user: { id: number },
    @Body() dto: CreateAppointmentDto,
  ) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId: user.id },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.appointmentsService.book(patient.id, dto);
  }

  @Get('mine')
  @Roles('PATIENT')
  async findMine(@CurrentUser() user: { id: number }) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId: user.id },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.appointmentsService.findByPatient(patient.id);
  }

  @Get('today')
  @Roles('DOCTOR')
  async findToday(@CurrentUser() user: { id: number }) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId: user.id },
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    return this.appointmentsService.findByDoctorAndDate(doctor.id, today);
  }

  @Get()
  @Roles('ADMIN', 'OWNER')
  findAll() {
    return this.appointmentsService.findAll();
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'DOCTOR')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAppointmentStatusDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.appointmentsService.updateStatus(id, dto.status, user);
  }
}
