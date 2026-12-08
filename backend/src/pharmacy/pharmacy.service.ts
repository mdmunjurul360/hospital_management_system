// ============================================================
// pharmacy.service.ts - Medicine stock + pharmacy orders.
// Order status changes adjust stock:
//   PENDING -> CONFIRMED : stock decreases (validated)
//   CONFIRMED -> CANCELLED : stock restored
// ============================================================
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { NotificationService } from '../common/notification.service';
import {
  CreateMedicineDto,
  CreatePharmacyOrderDto,
  UpdateMedicineDto,
  UpdateOxygenDto,
} from './dto';

type JwtUser = { id: number; email?: string; role: string };

@Injectable()
export class PharmacyService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationService,
  ) {}

  // ---------- Medicines ----------
  findMedicines() {
    return this.prisma.medicine.findMany({ orderBy: { name: 'asc' } });
  }

  createMedicine(dto: CreateMedicineDto) {
    return this.prisma.medicine.create({
      data: {
        name: dto.name,
        category: dto.category,
        stockQty: dto.stockQty,
        unit: dto.unit ?? 'pcs',
        price: dto.price,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        reorderLevel: dto.reorderLevel ?? 50,
      },
    });
  }

  async updateMedicine(id: number, dto: UpdateMedicineDto) {
    const med = await this.prisma.medicine.findUnique({ where: { id } });
    if (!med) throw new NotFoundException('Medicine not found');
    return this.prisma.medicine.update({
      where: { id },
      data: {
        ...dto,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
      },
    });
  }

  async removeMedicine(id: number) {
    const med = await this.prisma.medicine.findUnique({ where: { id } });
    if (!med) throw new NotFoundException('Medicine not found');
    await this.prisma.medicine.delete({ where: { id } });
    return { message: 'Medicine deleted' };
  }

  // ---------- Orders ----------
  async createOrder(patientId: number, dto: CreatePharmacyOrderDto) {
    const snapshot: { medicineId: number; name: string; price: number; qty: number }[] = [];
    let total = 0;
    for (const item of dto.items) {
      const med = await this.prisma.medicine.findUnique({
        where: { id: item.medicineId },
      });
      if (!med) throw new NotFoundException(`Medicine ${item.medicineId} not found`);
      snapshot.push({ medicineId: med.id, name: med.name, price: med.price, qty: item.qty });
      total += med.price * item.qty;
    }
    return this.prisma.pharmacyOrder.create({
      data: {
        patientId,
        items: JSON.stringify(snapshot),
        totalAmount: total,
        status: 'PENDING',
        note: dto.note ?? null,
      },
    });
  }

  findMyOrders(patientId: number) {
    return this.prisma.pharmacyOrder.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAllOrders() {
    return this.prisma.pharmacyOrder.findMany({
      include: { patient: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateOrderStatus(id: number, newStatus: string, user: JwtUser) {
    const order = await this.prisma.pharmacyOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Pharmacy order not found');

    const items: { medicineId: number; name: string; price: number; qty: number }[] =
      JSON.parse(order.items);

    if (order.status === 'PENDING' && newStatus === 'CONFIRMED') {
      // Validate stock then decrement, all in one transaction.
      await this.prisma.$transaction(async (tx) => {
        for (const item of items) {
          const med = await tx.medicine.findUnique({ where: { id: item.medicineId } });
          if (!med) throw new NotFoundException(`Medicine ${item.medicineId} not found`);
          if (item.qty > med.stockQty) {
            throw new BadRequestException(
              `Not enough stock for ${med.name}: requested ${item.qty}, available ${med.stockQty}`,
            );
          }
        }
        for (const item of items) {
          await tx.medicine.update({
            where: { id: item.medicineId },
            data: { stockQty: { decrement: item.qty } },
          });
        }
        await tx.pharmacyOrder.update({ where: { id }, data: { status: 'CONFIRMED' } });
      });
    } else if (order.status === 'CONFIRMED' && newStatus === 'CANCELLED') {
      await this.prisma.$transaction(async (tx) => {
        for (const item of items) {
          await tx.medicine.update({
            where: { id: item.medicineId },
            data: { stockQty: { increment: item.qty } },
          });
        }
        await tx.pharmacyOrder.update({ where: { id }, data: { status: 'CANCELLED' } });
      });
    } else {
      await this.prisma.pharmacyOrder.update({
        where: { id },
        data: { status: newStatus },
      });
    }

    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(actor, 'ORDER_STATUS', 'PharmacyOrder', id, `${order.status} -> ${newStatus}`);

    const patient = await this.prisma.patient.findUnique({ where: { id: order.patientId } });
    if (patient?.userId) {
      await this.notifications.notify(
        patient.userId,
        'Pharmacy order update',
        `Your pharmacy order #${id} is now ${newStatus}.`,
        'INFO',
      );
    }

    return this.prisma.pharmacyOrder.findUnique({ where: { id } });
  }

  // ---------- Oxygen ----------
  findOxygen() {
    return this.prisma.oxygenStock.findMany({ orderBy: { id: 'asc' } });
  }

  async updateOxygen(id: number, dto: UpdateOxygenDto) {
    const row = await this.prisma.oxygenStock.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Oxygen stock not found');
    return this.prisma.oxygenStock.update({ where: { id }, data: dto });
  }
}
