// ============================================================
// pharmacy.controller.ts - Routes for pharmacy.
//   GET    /pharmacy/medicines          (any logged-in)
//   POST   /pharmacy/medicines          (ADMIN)
//   PATCH  /pharmacy/medicines/:id      (ADMIN)
//   DELETE /pharmacy/medicines/:id      (ADMIN)
//   POST   /pharmacy/orders             (PATIENT)
//   GET    /pharmacy/orders/mine        (PATIENT)
//   GET    /pharmacy/orders             (ADMIN, OWNER)
//   PATCH  /pharmacy/orders/:id/status  (ADMIN)
//   GET    /pharmacy/oxygen             (ADMIN, OWNER)
//   PATCH  /pharmacy/oxygen/:id         (ADMIN)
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
import { PharmacyService } from './pharmacy.service';
import {
  CreateMedicineDto,
  CreatePharmacyOrderDto,
  UpdateMedicineDto,
  UpdateOrderStatusDto,
  UpdateOxygenDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('pharmacy')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PharmacyController {
  constructor(
    private pharmacyService: PharmacyService,
    private prisma: PrismaService,
  ) {}

  private async patientIdFor(userId: number) {
    const patient = await this.prisma.patient.findUnique({ where: { userId } });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return patient.id;
  }

  @Get('medicines')
  findMedicines() {
    return this.pharmacyService.findMedicines();
  }

  @Post('medicines')
  @Roles('ADMIN')
  createMedicine(@Body() dto: CreateMedicineDto) {
    return this.pharmacyService.createMedicine(dto);
  }

  @Patch('medicines/:id')
  @Roles('ADMIN')
  updateMedicine(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMedicineDto) {
    return this.pharmacyService.updateMedicine(id, dto);
  }

  @Delete('medicines/:id')
  @Roles('ADMIN')
  removeMedicine(@Param('id', ParseIntPipe) id: number) {
    return this.pharmacyService.removeMedicine(id);
  }

  @Post('orders')
  @Roles('PATIENT')
  async createOrder(
    @CurrentUser() user: { id: number },
    @Body() dto: CreatePharmacyOrderDto,
  ) {
    const patientId = await this.patientIdFor(user.id);
    return this.pharmacyService.createOrder(patientId, dto);
  }

  @Get('orders/mine')
  @Roles('PATIENT')
  async findMyOrders(@CurrentUser() user: { id: number }) {
    const patientId = await this.patientIdFor(user.id);
    return this.pharmacyService.findMyOrders(patientId);
  }

  @Get('orders')
  @Roles('ADMIN', 'OWNER')
  findAllOrders() {
    return this.pharmacyService.findAllOrders();
  }

  @Patch('orders/:id/status')
  @Roles('ADMIN')
  updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.pharmacyService.updateOrderStatus(id, dto.status, user);
  }

  @Get('oxygen')
  @Roles('ADMIN', 'OWNER')
  findOxygen() {
    return this.pharmacyService.findOxygen();
  }

  @Patch('oxygen/:id')
  @Roles('ADMIN')
  updateOxygen(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOxygenDto) {
    return this.pharmacyService.updateOxygen(id, dto);
  }
}
