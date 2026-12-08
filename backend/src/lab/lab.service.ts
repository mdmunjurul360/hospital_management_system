// ============================================================
// lab.service.ts - Lab test orders and results.
// ============================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { NotificationService } from '../common/notification.service';
import { CreateLabOrderDto, UpdateLabResultDto } from './dto';

type JwtUser = { id: number; email?: string; role: string };

const INCLUDE = {
  patient: { select: { id: true, name: true, phone: true } },
  test: true,
  doctor: { include: { user: { select: { name: true } } } },
};

@Injectable()
export class LabService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationService,
  ) {}

  async create(dto: CreateLabOrderDto, user: JwtUser) {
    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    const test = await this.prisma.labTest.findUnique({ where: { id: dto.testId } });
    if (!test) throw new NotFoundException('Lab test not found');

    let doctorId: number | null = null;
    if (user.role === 'DOCTOR') {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId: user.id } });
      if (!doctor) throw new NotFoundException('Doctor profile not found');
      doctorId = doctor.id;
    }

    return this.prisma.labOrder.create({
      data: { patientId: dto.patientId, testId: dto.testId, doctorId, status: 'ORDERED' },
      include: INCLUDE,
    });
  }

  findMine(patientId: number) {
    return this.prisma.labOrder.findMany({
      where: { patientId },
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(user: JwtUser) {
    if (user.role === 'DOCTOR') {
      const doctor = await this.prisma.doctor.findUnique({ where: { userId: user.id } });
      if (!doctor) throw new NotFoundException('Doctor profile not found');
      return this.prisma.labOrder.findMany({
        where: { doctorId: doctor.id },
        include: INCLUDE,
        orderBy: { createdAt: 'desc' },
      });
    }
    return this.prisma.labOrder.findMany({
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: string) {
    const order = await this.prisma.labOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Lab order not found');
    return this.prisma.labOrder.update({
      where: { id },
      data: { status },
      include: INCLUDE,
    });
  }

  async updateResult(id: number, dto: UpdateLabResultDto, user: JwtUser) {
    const order = await this.prisma.labOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Lab order not found');

    const updated = await this.prisma.labOrder.update({
      where: { id },
      data: {
        result: dto.result,
        resultNote: dto.resultNote ?? null,
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      include: INCLUDE,
    });

    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(actor, 'LAB_RESULT', 'LabOrder', id, `Result entered: ${dto.result}`);

    const patient = await this.prisma.patient.findUnique({ where: { id: order.patientId } });
    if (patient?.userId) {
      await this.notifications.notify(
        patient.userId,
        'Lab report ready',
        `Your ${updated.test.name} report is ready.`,
        'SUCCESS',
      );
    }

    return updated;
  }
}
