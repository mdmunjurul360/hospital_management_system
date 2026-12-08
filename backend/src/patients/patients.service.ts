// ============================================================
// patients.service.ts - Logic for patient management.
// Admitting a patient also marks their bed as occupied;
// discharging frees the bed again.
// Invariant: bed.isOccupied === (bed.status === 'OCCUPIED').
// ============================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { NotificationService } from '../common/notification.service';
import { CreatePatientDto, UpdatePatientDto } from './dto';

type JwtUser = { id: number; email?: string; role: string };

@Injectable()
export class PatientsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationService,
  ) {}

  // All patients (admin view), with doctor + bed info
  findAll() {
    return this.prisma.patient.findMany({
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        bed: true,
      },
      orderBy: { id: 'desc' },
    });
  }

  // Patients assigned to one doctor (doctor dashboard)
  findByDoctor(doctorId: number) {
    return this.prisma.patient.findMany({
      where: { doctorId },
      include: { bed: true },
      orderBy: { admittedAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        bed: true,
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async create(dto: CreatePatientDto, user?: JwtUser) {
    const patient = await this.prisma.patient.create({ data: dto });
    if (user) {
      const actor = await this.audit.actorFromUser(user);
      await this.audit.log(actor, 'CREATE', 'Patient', patient.id, `Created patient ${patient.name}`);
    }
    return patient;
  }

  async update(id: number, dto: UpdatePatientDto, user?: JwtUser) {
    const patient = await this.findOne(id);
    const isAdmit = dto.status === 'ADMITTED';
    const isDischarge = dto.status === 'DISCHARGED';

    // If a bed is being assigned, mark it occupied
    if (dto.bedId) {
      await this.prisma.bed.update({
        where: { id: dto.bedId },
        data: { isOccupied: true, status: 'OCCUPIED' },
      });
    }

    // If the patient is discharged, free their old bed (needs cleaning)
    if (isDischarge && patient.bedId) {
      await this.prisma.bed.update({
        where: { id: patient.bedId },
        data: { isOccupied: false, status: 'CLEANING' },
      });
    }

    const updated = await this.prisma.patient.update({
      where: { id },
      data: {
        ...dto,
        // Track admission/discharge times automatically
        admittedAt: isAdmit ? new Date() : patient.admittedAt,
        dischargedAt: isDischarge ? new Date() : patient.dischargedAt,
        // Discharged patients no longer hold a bed
        bedId: isDischarge ? null : dto.bedId,
      },
      include: { bed: true },
    });

    if (user) {
      const actor = await this.audit.actorFromUser(user);
      const action = isAdmit ? 'ADMIT' : isDischarge ? 'DISCHARGE' : 'UPDATE';
      await this.audit.log(actor, action, 'Patient', id, `${action} patient ${patient.name}`);
    }

    if (patient.userId && (isAdmit || isDischarge)) {
      await this.notifications.notify(
        patient.userId,
        isAdmit ? 'Admitted' : 'Discharged',
        isAdmit
          ? 'You have been admitted to Aru Care Hospital. Get well soon!'
          : 'You have been discharged from Aru Care Hospital. Take care!',
        'INFO',
      );
    }

    return updated;
  }

  async remove(id: number, user?: JwtUser) {
    const patient = await this.findOne(id);
    if (patient.bedId) {
      await this.prisma.bed.update({
        where: { id: patient.bedId },
        data: { isOccupied: false, status: 'CLEANING' },
      });
    }
    await this.prisma.patient.delete({ where: { id } });
    if (user) {
      const actor = await this.audit.actorFromUser(user);
      await this.audit.log(actor, 'DELETE', 'Patient', id, `Deleted patient ${patient.name}`);
    }
    return { message: 'Patient deleted' };
  }
}
