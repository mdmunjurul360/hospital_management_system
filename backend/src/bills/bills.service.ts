// ============================================================
// bills.service.ts - Bill creation, payments, and automatic
// bill generation (bed + doctor fee + lab + pharmacy).
// ============================================================
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { NotificationService } from '../common/notification.service';
import { CreateBillDto } from './dto';

type JwtUser = { id: number; email?: string; role: string };

@Injectable()
export class BillsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationService,
  ) {}

  private recomputeStatus(amount: number, paidAmount: number): string {
    if (paidAmount >= amount) return 'PAID';
    if (paidAmount > 0) return 'PARTIAL';
    return 'UNPAID';
  }

  async create(dto: CreateBillDto, user: JwtUser) {
    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    const bill = await this.prisma.bill.create({
      data: {
        patientId: dto.patientId,
        description: dto.description,
        amount: dto.amount,
        items: dto.items ?? null,
        paidAmount: 0,
        status: 'UNPAID',
      },
    });
    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(actor, 'CREATE', 'Bill', bill.id, `Bill ৳${dto.amount} for ${patient.name}`);
    return bill;
  }

  async pay(id: number, amount: number, user: JwtUser) {
    const bill = await this.prisma.bill.findUnique({ where: { id } });
    if (!bill) throw new NotFoundException('Bill not found');

    const paidAmount = Math.min(bill.amount, bill.paidAmount + amount);
    const updated = await this.prisma.bill.update({
      where: { id },
      data: { paidAmount, status: this.recomputeStatus(bill.amount, paidAmount) },
    });

    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(
      actor,
      'BILL_PAYMENT',
      'Bill',
      id,
      `Paid ৳${amount}, total paid ৳${paidAmount} of ৳${bill.amount}`,
    );

    const patient = await this.prisma.patient.findUnique({ where: { id: bill.patientId } });
    if (patient?.userId) {
      await this.notifications.notify(
        patient.userId,
        'Payment received',
        `We received ৳${amount} for your bill (${bill.description}). Status: ${updated.status}.`,
        'SUCCESS',
      );
    }
    return updated;
  }

  async generate(patientId: number, user: JwtUser) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: { bed: true, doctor: true },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const items: { label: string; amount: number }[] = [];

    // Bed charge
    if (patient.status === 'ADMITTED' && patient.bed) {
      const admittedAt = patient.admittedAt ?? new Date();
      const days = Math.max(
        1,
        Math.ceil((Date.now() - admittedAt.getTime()) / 86400000),
      );
      const charge = days * patient.bed.dailyCharge;
      if (charge > 0) {
        items.push({
          label: `Bed charge (${patient.bed.label}, ${days} day${days > 1 ? 's' : ''} x ৳${patient.bed.dailyCharge})`,
          amount: charge,
        });
      }
    }

    // Doctor consultation fee
    if (patient.doctor) {
      items.push({
        label: `Doctor fee (${patient.doctor.department})`,
        amount: patient.doctor.consultationFee,
      });
    }

    // Completed, unbilled lab orders
    const labOrders = await this.prisma.labOrder.findMany({
      where: { patientId, status: 'COMPLETED', billed: false },
      include: { test: true },
    });
    for (const lo of labOrders) {
      items.push({ label: `Lab: ${lo.test.name}`, amount: lo.test.price });
    }

    // Delivered, unbilled pharmacy orders
    const pharmOrders = await this.prisma.pharmacyOrder.findMany({
      where: { patientId, status: 'DELIVERED', billed: false },
    });
    for (const po of pharmOrders) {
      items.push({ label: `Pharmacy order #${po.id}`, amount: po.totalAmount });
    }

    const total = items.reduce((sum, i) => sum + i.amount, 0);
    if (total === 0) {
      throw new BadRequestException('Nothing to bill for this patient');
    }

    const today = new Date().toISOString().slice(0, 10);

    const bill = await this.prisma.$transaction(async (tx) => {
      const created = await tx.bill.create({
        data: {
          patientId,
          description: `Hospital bill — ${today}`,
          amount: total,
          paidAmount: 0,
          items: JSON.stringify(items),
          status: 'UNPAID',
        },
      });
      if (labOrders.length > 0) {
        await tx.labOrder.updateMany({
          where: { id: { in: labOrders.map((l) => l.id) } },
          data: { billed: true },
        });
      }
      if (pharmOrders.length > 0) {
        await tx.pharmacyOrder.updateMany({
          where: { id: { in: pharmOrders.map((p) => p.id) } },
          data: { billed: true },
        });
      }
      return created;
    });

    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(actor, 'CREATE', 'Bill', bill.id, `Generated bill ৳${total} for ${patient.name}`);

    if (patient.userId) {
      await this.notifications.notify(
        patient.userId,
        'New bill',
        `A bill of ৳${total} has been generated for you.`,
        'INFO',
      );
    }

    return bill;
  }
}
