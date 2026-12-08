// ============================================================
// prescriptions.service.ts - Logic for prescriptions.
// Doctors create them; doctors and patients can view them.
// ============================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrescriptionDto } from './dto';

@Injectable()
export class PrescriptionsService {
  constructor(private prisma: PrismaService) {}

  async create(doctorId: number, dto: CreatePrescriptionDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    return this.prisma.prescription.create({
      data: {
        doctorId,
        patientId: dto.patientId,
        diagnosis: dto.diagnosis,
        medicines: dto.medicines,
        advice: dto.advice,
      },
      include: {
        patient: { select: { name: true } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
  }

  // Prescriptions written by one doctor
  findByDoctor(doctorId: number) {
    return this.prisma.prescription.findMany({
      where: { doctorId },
      include: { patient: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Prescriptions of one patient (patient dashboard)
  findByPatient(patientId: number) {
    return this.prisma.prescription.findMany({
      where: { patientId },
      include: {
        doctor: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
