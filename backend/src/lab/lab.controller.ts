// ============================================================
// lab.controller.ts - Routes for lab orders.
//   POST  /lab/orders             (DOCTOR, ADMIN)
//   GET   /lab/orders/mine        (PATIENT)
//   GET   /lab/orders             (ADMIN, OWNER, DOCTOR-own)
//   PATCH /lab/orders/:id/status  (ADMIN)
//   PATCH /lab/orders/:id/result  (ADMIN)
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
import { LabService } from './lab.service';
import { CreateLabOrderDto, UpdateLabResultDto, UpdateLabStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('lab')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LabController {
  constructor(
    private labService: LabService,
    private prisma: PrismaService,
  ) {}

  @Post('orders')
  @Roles('DOCTOR', 'ADMIN')
  create(
    @Body() dto: CreateLabOrderDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.labService.create(dto, user);
  }

  @Get('orders/mine')
  @Roles('PATIENT')
  async findMine(@CurrentUser() user: { id: number }) {
    const patient = await this.prisma.patient.findUnique({ where: { userId: user.id } });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.labService.findMine(patient.id);
  }

  @Get('orders')
  @Roles('ADMIN', 'OWNER', 'DOCTOR')
  findAll(@CurrentUser() user: { id: number; email?: string; role: string }) {
    return this.labService.findAll(user);
  }

  @Patch('orders/:id/status')
  @Roles('ADMIN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLabStatusDto,
  ) {
    return this.labService.updateStatus(id, dto.status);
  }

  @Patch('orders/:id/result')
  @Roles('ADMIN')
  updateResult(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLabResultDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.labService.updateResult(id, dto, user);
  }
}
