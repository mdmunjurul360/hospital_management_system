// ============================================================
// dashboard.controller.ts
//   GET /dashboard/owner   -> hospital overview (OWNER only)
//   GET /dashboard/reports -> 14-day reports (OWNER only)
// ============================================================
import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('owner')
  @Roles('OWNER')
  getOwnerStats() {
    return this.dashboardService.getOwnerStats();
  }

  @Get('reports')
  @Roles('OWNER')
  getReports() {
    return this.dashboardService.getReports();
  }
}
