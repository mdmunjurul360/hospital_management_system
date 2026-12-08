// ============================================================
// monitoring.controller.ts
//   GET  /monitoring/my-patients (DOCTOR)
//   POST /monitoring/vitals      (DOCTOR, ADMIN)
//   GET  /monitoring/cameras     (DOCTOR, ADMIN, OWNER)
// ============================================================
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { CreateVitalDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('monitoring')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MonitoringController {
  constructor(private monitoringService: MonitoringService) {}

  @Get('my-patients')
  @Roles('DOCTOR')
  myPatients(@CurrentUser() user: { id: number; email?: string; role: string }) {
    return this.monitoringService.myPatients(user);
  }

  @Post('vitals')
  @Roles('DOCTOR', 'ADMIN')
  recordVital(
    @Body() dto: CreateVitalDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.monitoringService.recordVital(dto, user);
  }

  @Get('cameras')
  @Roles('DOCTOR', 'ADMIN', 'OWNER')
  cameras() {
    return this.monitoringService.cameras();
  }
}
