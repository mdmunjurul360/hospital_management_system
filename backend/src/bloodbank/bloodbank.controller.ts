// ============================================================
// bloodbank.controller.ts
//   GET   /bloodbank      -> PUBLIC stock list
//   PATCH /bloodbank/:id  -> update units (ADMIN)
// ============================================================
import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { UpdateBloodStockDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';

@Controller('bloodbank')
export class BloodbankPublicController {
  constructor(private prisma: PrismaService) {}

  @Get()
  findAll() {
    return this.prisma.bloodStock.findMany({ orderBy: { bloodGroup: 'asc' } });
  }
}

@Controller('bloodbank')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BloodbankController {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBloodStockDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    const row = await this.prisma.bloodStock.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Blood stock not found');
    const updated = await this.prisma.bloodStock.update({
      where: { id },
      data: { units: dto.units },
    });
    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(
      actor,
      'STOCK_UPDATE',
      'BloodStock',
      id,
      `${row.bloodGroup}: ${row.units} -> ${dto.units} units`,
    );
    return updated;
  }
}
