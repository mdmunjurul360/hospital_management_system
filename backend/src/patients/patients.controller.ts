// ============================================================
// patients.controller.ts - Routes for patient management.
//   GET    /patients        -> all patients (ADMIN, OWNER)
//   GET    /patients/mine   -> my patients (DOCTOR)
//   POST   /patients        -> add patient (ADMIN)
//   PATCH  /patients/:id    -> update/admit/discharge (ADMIN)
//   DELETE /patients/:id    -> delete (ADMIN)
// ============================================================
import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto, UpdatePatientDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(
    private patientsService: PatientsService,
    private prisma: PrismaService,
  ) {}

  @Get()
  @Roles('ADMIN', 'OWNER')
  findAll() {
    return this.patientsService.findAll();
  }

  // Doctor: patients assigned to me
  @Get('mine')
  @Roles('DOCTOR')
  async findMine(@CurrentUser() user: { id: number }) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId: user.id },
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    return this.patientsService.findByDoctor(doctor.id);
  }

  @Get(':id')
  @Roles('ADMIN', 'OWNER', 'DOCTOR')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.patientsService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  create(
    @Body() dto: CreatePatientDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.patientsService.create(dto, user);
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePatientDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.patientsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.patientsService.remove(id, user);
  }
}
