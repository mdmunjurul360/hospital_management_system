// ============================================================
// beds.service.ts - Logic for bed/ward management.
// Each bed shows which patient is in it (if occupied).
// Invariant: isOccupied === (status === 'OCCUPIED').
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
  CreateBedDto,
  TransferPatientDto,
  UpdateBedDto,
} from './dto';

type JwtUser = { id: number; email?: string; role: string };

@Injectable()
export class BedsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationService,
  ) {}

  findAll() {
    return this.prisma.bed.findMany({
      include: {
        patient: { select: { id: true, name: true, disease: true } },
      },
      orderBy: [{ type: 'asc' }, { label: 'asc' }],
    });
  }

  async findOne(id: number) {
    const bed = await this.prisma.bed.findUnique({ where: { id } });
    if (!bed) throw new NotFoundException('Bed not found');
    return bed;
  }

  create(dto: CreateBedDto) {
    const status = dto.status ?? (dto.isOccupied ? 'OCCUPIED' : 'FREE');
    return this.prisma.bed.create({
      data: { ...dto, status, isOccupied: status === 'OCCUPIED' },
    });
  }

  async update(id: number, dto: UpdateBedDto) {
    await this.findOne(id);
    const data: Record<string, unknown> = { ...dto };
    // Keep isOccupied and status in sync when either changes.
    if (dto.status !== undefined) data.isOccupied = dto.status === 'OCCUPIED';
    else if (dto.isOccupied !== undefined)
      data.status = dto.isOccupied ? 'OCCUPIED' : 'FREE';
    return this.prisma.bed.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.bed.delete({ where: { id } });
    return { message: 'Bed deleted' };
  }

  // Admin can only set FREE or CLEANING here; OCCUPIED comes
  // from admit/transfer so a patient is always attached.
  async updateStatus(id: number, status: string) {
    await this.findOne(id);
    if (status !== 'FREE' && status !== 'CLEANING') {
      throw new BadRequestException('Only FREE or CLEANING status can be set directly');
    }
    return this.prisma.bed.update({
      where: { id },
      data: { status, isOccupied: false },
    });
  }

  // Move an admitted patient to a different (FREE) bed.
  async transfer(dto: TransferPatientDto, user: JwtUser) {
    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    const target = await this.prisma.bed.findUnique({ where: { id: dto.toBedId } });
    if (!target) throw new NotFoundException('Target bed not found');
    if (target.status !== 'FREE') {
      throw new BadRequestException(`Target bed ${target.label} is not FREE (currently ${target.status})`);
    }
    const oldBedId = patient.bedId;

    const updated = await this.prisma.$transaction(async (tx) => {
      if (oldBedId) {
        await tx.bed.update({
          where: { id: oldBedId },
          data: { status: 'CLEANING', isOccupied: false },
        });
      }
      await tx.bed.update({
        where: { id: dto.toBedId },
        data: { status: 'OCCUPIED', isOccupied: true },
      });
      return tx.patient.update({
        where: { id: dto.patientId },
        data: { bedId: dto.toBedId },
        include: { bed: true },
      });
    });

    const actor = await this.audit.actorFromUser(user);
    await this.audit.log(
      actor,
      'TRANSFER',
      'Patient',
      dto.patientId,
      `Transferred ${patient.name} to bed ${target.label}`,
    );
    if (patient.userId) {
      await this.notifications.notify(
        patient.userId,
        'Bed transfer',
        `You have been moved to bed ${target.label} (${target.ward}).`,
        'INFO',
      );
    }
    return updated;
  }
}
