// ============================================================
// monitoring.service.ts - Doctor's admitted patients with
// latest vitals, vital recording, and demo camera list.
// ============================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVitalDto } from './dto';

type JwtUser = { id: number; email?: string; role: string };

@Injectable()
export class MonitoringService {
  constructor(private prisma: PrismaService) {}

  async myPatients(user: JwtUser) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId: user.id } });
    if (!doctor) throw new NotFoundException('Doctor profile not found');

    const patients = await this.prisma.patient.findMany({
      where: { doctorId: doctor.id, status: 'ADMITTED' },
      include: { bed: true },
      orderBy: { admittedAt: 'desc' },
    });

    const result = [];
    for (const p of patients) {
      const latestVital = await this.prisma.vital.findFirst({
        where: { patientId: p.id },
        orderBy: { createdAt: 'desc' },
      });
      result.push({ ...p, latestVital: latestVital ?? null });
    }
    return result;
  }

  async recordVital(dto: CreateVitalDto, user: JwtUser) {
    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true },
    });
    return this.prisma.vital.create({
      data: {
        patientId: dto.patientId,
        heartRate: dto.heartRate,
        spo2: dto.spo2,
        temperature: dto.temperature,
        bloodPressure: dto.bloodPressure,
        recordedBy: dbUser?.name ?? user.email ?? 'Unknown',
      },
    });
  }

  async cameras() {
    const beds = await this.prisma.bed.findMany({
      include: { patient: { select: { name: true } } },
      orderBy: [{ type: 'asc' }, { label: 'asc' }],
    });
    return beds.map((bed) => ({
      id: bed.id,
      label: `${bed.label} Camera`,
      ward: bed.ward,
      bedType: bed.type,
      bedStatus: bed.status,
      patientName: bed.patient?.name ?? null,
      feedStatus: 'DEMO FEED',
    }));
  }
}
