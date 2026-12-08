// ambulance.service.ts - Ambulance booking logic.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAmbulanceDto } from './dto';

@Injectable()
export class AmbulanceService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateAmbulanceDto) {
    return this.prisma.ambulanceBooking.create({
      data: {
        patientName: dto.patientName,
        phone: dto.phone,
        pickupAddress: dto.pickupAddress,
        destination: dto.destination ?? 'Aru Care Hospital',
        date: dto.date,
        time: dto.time,
        note: dto.note ?? null,
        status: 'PENDING',
      },
    });
  }

  findAll() {
    return this.prisma.ambulanceBooking.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: string) {
    const booking = await this.prisma.ambulanceBooking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Ambulance booking not found');
    return this.prisma.ambulanceBooking.update({ where: { id }, data: { status } });
  }
}
