// ============================================================
// bills.controller.ts - Patient bills.
//   GET   /bills/mine               -> my bills (PATIENT)
//   GET   /bills                    -> all bills (ADMIN, OWNER)
//   POST  /bills                    -> create bill (ADMIN)
//   PATCH /bills/:id/pay            -> record payment (ADMIN)
//   POST  /bills/generate/:patientId -> auto-generate bill (ADMIN)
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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { BillsService } from './bills.service';
import { CreateBillDto, PayBillDto } from './dto';

@Controller('bills')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillsController {
  constructor(
    private prisma: PrismaService,
    private billsService: BillsService,
  ) {}

  @Get('mine')
  @Roles('PATIENT')
  async findMine(@CurrentUser() user: { id: number }) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId: user.id },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return this.prisma.bill.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get()
  @Roles('ADMIN', 'OWNER')
  findAll() {
    return this.prisma.bill.findMany({
      include: { patient: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post()
  @Roles('ADMIN')
  create(
    @Body() dto: CreateBillDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.billsService.create(dto, user);
  }

  @Patch(':id/pay')
  @Roles('ADMIN')
  pay(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PayBillDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.billsService.pay(id, dto.amount, user);
  }

  @Post('generate/:patientId')
  @Roles('ADMIN')
  generate(
    @Param('patientId', ParseIntPipe) patientId: number,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.billsService.generate(patientId, user);
  }
}
