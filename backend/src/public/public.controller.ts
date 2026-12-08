// ============================================================
// public.controller.ts - Data for the public website.
// These routes do NOT need login - anyone can view them.
//   GET /public/doctors  -> active doctors list
//   GET /public/services -> hospital services
//   GET /public/tests    -> diagnostic tests with prices
// ============================================================
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('public')
export class PublicController {
  constructor(private prisma: PrismaService) {}

  @Get('doctors')
  getDoctors() {
    return this.prisma.doctor.findMany({
      where: { isActive: true },
      include: { user: { select: { name: true } } },
      orderBy: [{ department: 'asc' }, { id: 'asc' }],
    });
  }

  @Get('services')
  getServices() {
    return this.prisma.service.findMany({ orderBy: { id: 'asc' } });
  }

  @Get('tests')
  getTests() {
    return this.prisma.labTest.findMany({ orderBy: { id: 'asc' } });
  }
}
