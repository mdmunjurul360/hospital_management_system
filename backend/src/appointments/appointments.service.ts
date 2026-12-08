// ============================================================
// appointments.service.ts - Logic for serial/appointment booking.
// When a patient books, we automatically give the next serial
// number for that doctor on that date (1, 2, 3, ...).
// ============================================================
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { NotificationService } from '../common/notification.service';
import { CreateAppointmentDto } from './dto';

type JwtUser = { id: number; email?: string; role: string };

@Injectable()
export class AppointmentsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationService,
  ) {}

  // Book an appointment for a patient; serial number is automatic
  async book(patientId: number, dto: CreateAppointmentDto) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
      include: { user: { select: { id: true, name: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');

    // Count existing appointments for this doctor+date to set serial
    const count = await this.prisma.appointment.count({
      where: { doctorId: dto.doctorId, date: dto.date },
    });

    const appointment = await this.prisma.appointment.create({
      data: {
        patientId,
        doctorId: dto.doctorId,
        date: dto.date,
        timeSlot: dto.timeSlot,
        reason: dto.reason,
        serialNo: count + 1,
        status: 'PENDING',
      },
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        patient: { select: { name: true } },
      },
    });

    // Notify the doctor and the patient.
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    await this.notifications.notify(
      doctor.userId,
      'New appointment booked',
      `${patient?.name ?? 'A patient'} booked an appointment on ${dto.date} at ${dto.timeSlot} (serial #${appointment.serialNo}).`,
      'INFO',
    );
    if (patient?.userId) {
      await this.notifications.notify(
        patient.userId,
        'Appointment booked',
        `Appointment booked, serial #${appointment.serialNo} with ${doctor.user.name} on ${dto.date} at ${dto.timeSlot}.`,
        'SUCCESS',
      );
    }

    return appointment;
  }

  // All appointments (admin view)
  findAll() {
    return this.prisma.appointment.findMany({
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        patient: { select: { name: true, phone: true } },
      },
      orderBy: [{ date: 'desc' }, { serialNo: 'asc' }],
    });
  }

  // Appointments of one patient (patient dashboard)
  findByPatient(patientId: number) {
    return this.prisma.appointment.findMany({
      where: { patientId },
      include: {
        doctor: {
          include: { user: { select: { name: true } } },
        },
      },
      orderBy: [{ date: 'desc' }, { serialNo: 'asc' }],
    });
  }

  // Appointments of one doctor for a specific date (doctor dashboard)
  findByDoctorAndDate(doctorId: number, date: string) {
    return this.prisma.appointment.findMany({
      where: { doctorId, date },
      include: {
        patient: { select: { id: true, name: true, age: true, gender: true } },
      },
      orderBy: { serialNo: 'asc' },
    });
  }

  async updateStatus(id: number, status: string, user?: JwtUser) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { patient: true, doctor: { include: { user: { select: { name: true } } } } },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status },
    });

    if (user) {
      const actor = await this.audit.actorFromUser(user);
      await this.audit.log(
        actor,
        'APPOINTMENT_STATUS',
        'Appointment',
        id,
        `${appointment.status} -> ${status}`,
      );
    }

    if (appointment.patient.userId) {
      await this.notifications.notify(
        appointment.patient.userId,
        `Appointment ${status}`,
        `Your appointment with ${appointment.doctor.user.name} on ${appointment.date} is now ${status}.`,
        'INFO',
      );
    }

    return updated;
  }
}
