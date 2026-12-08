// ============================================================
// dashboard.service.ts - Calculates the numbers shown on the
// Owner dashboard: admissions, ICU occupancy, emergency and
// OT counts, doctor count, medicine & oxygen stock, sales.
// Everything is computed live from the database.
// ============================================================
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOwnerStats() {
    const todayStart = startOfToday();

    const [
      totalPatients,
      admitted,
      discharged,
      totalDoctors,
      activeDoctors,
      beds,
      medicines,
      oxygen,
      bills,
      patientsByDepartmentRaw,
      recentAdmissions,
      pendingPharmacyOrders,
      pendingLabOrders,
      pendingAmbulance,
      bloodStock,
      todayAdmissions,
      todayDischarges,
      todayBills,
    ] = await Promise.all([
      this.prisma.patient.count(),
      this.prisma.patient.count({ where: { status: 'ADMITTED' } }),
      this.prisma.patient.count({ where: { status: 'DISCHARGED' } }),
      this.prisma.doctor.count(),
      this.prisma.doctor.count({ where: { isActive: true } }),
      this.prisma.bed.findMany(),
      this.prisma.medicine.findMany(),
      this.prisma.oxygenStock.findMany(),
      this.prisma.bill.findMany(),
      this.prisma.patient.groupBy({
        by: ['department'],
        _count: { id: true },
      }),
      this.prisma.patient.findMany({
        where: { status: 'ADMITTED' },
        include: { bed: true },
        orderBy: { admittedAt: 'desc' },
        take: 5,
      }),
      this.prisma.pharmacyOrder.count({ where: { status: 'PENDING' } }),
      this.prisma.labOrder.count({
        where: { status: { in: ['ORDERED', 'SAMPLE_COLLECTED'] } },
      }),
      this.prisma.ambulanceBooking.count({ where: { status: 'PENDING' } }),
      this.prisma.bloodStock.findMany({ orderBy: { bloodGroup: 'asc' } }),
      this.prisma.patient.count({ where: { admittedAt: { gte: todayStart } } }),
      this.prisma.patient.count({ where: { dischargedAt: { gte: todayStart } } }),
      this.prisma.bill.findMany({ where: { createdAt: { gte: todayStart } } }),
    ]);

    // Bed occupancy per type (ICU / EMERGENCY / OT / ...)
    const bedSummary: Record<string, { total: number; occupied: number }> = {};
    for (const bed of beds) {
      if (!bedSummary[bed.type]) bedSummary[bed.type] = { total: 0, occupied: 0 };
      bedSummary[bed.type].total += 1;
      if (bed.isOccupied) bedSummary[bed.type].occupied += 1;
    }

    // Medicine stock: total units + how many items are low (< 50)
    const totalMedicineUnits = medicines.reduce(
      (sum, m) => sum + m.stockQty,
      0,
    );
    const lowStockMedicines = medicines.filter((m) => m.stockQty < 50);

    // Oxygen: total cylinders across all types
    const totalOxygenCylinders = oxygen.reduce(
      (sum, o) => sum + o.quantity,
      0,
    );
    const oxygenInUse = oxygen.reduce((sum, o) => sum + o.inUse, 0);

    // Sales: total billed, collected (paidAmount), outstanding
    const totalSales = bills.reduce((sum, b) => sum + b.amount, 0);
    const collectedSales = bills.reduce((sum, b) => sum + b.paidAmount, 0);
    const todayRevenue = todayBills.reduce((sum, b) => sum + b.paidAmount, 0);

    // Patients grouped by department (for the chart/list)
    const patientsByDepartment = patientsByDepartmentRaw.map((row) => ({
      department: row.department ?? 'General',
      count: row._count.id,
    }));

    return {
      totalPatients,
      admitted,
      discharged,
      totalDoctors,
      activeDoctors,
      bedSummary,
      icu: bedSummary['ICU'] ?? { total: 0, occupied: 0 },
      emergency: bedSummary['EMERGENCY'] ?? { total: 0, occupied: 0 },
      ot: bedSummary['OT'] ?? { total: 0, occupied: 0 },
      totalMedicineUnits,
      lowStockMedicines: lowStockMedicines.map((m) => ({
        name: m.name,
        stockQty: m.stockQty,
        unit: m.unit,
      })),
      totalOxygenCylinders,
      oxygenInUse,
      oxygen,
      totalSales,
      collectedSales,
      outstandingSales: totalSales - collectedSales,
      patientsByDepartment,
      recentAdmissions,
      pendingPharmacyOrders,
      pendingLabOrders,
      pendingAmbulance,
      bloodStock,
      todayAdmissions,
      todayDischarges,
      todayRevenue,
    };
  }

  async getReports() {
    const days: string[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(dateKey(d));
    }
    const since = new Date();
    since.setDate(since.getDate() - 13);
    since.setHours(0, 0, 0, 0);

    const [admittedPatients, dischargedPatients, recentBills, patientsByDepartmentRaw, diseaseRaw, beds] =
      await Promise.all([
        this.prisma.patient.findMany({
          where: { admittedAt: { gte: since } },
          select: { admittedAt: true },
        }),
        this.prisma.patient.findMany({
          where: { dischargedAt: { gte: since } },
          select: { dischargedAt: true },
        }),
        this.prisma.bill.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true, paidAmount: true },
        }),
        this.prisma.patient.groupBy({
          by: ['department'],
          _count: { id: true },
        }),
        this.prisma.patient.groupBy({
          by: ['disease'],
          _count: { id: true },
          orderBy: { _count: { id: 'desc' } },
          take: 8,
        }),
        this.prisma.bed.findMany({ select: { type: true, isOccupied: true } }),
      ]);

    const countByDay = (dates: (Date | null)[]) => {
      const map = new Map<string, number>(days.map((d) => [d, 0]));
      for (const dt of dates) {
        if (!dt) continue;
        const key = dateKey(dt);
        if (map.has(key)) map.set(key, (map.get(key) ?? 0) + 1);
      }
      return days.map((date) => ({ date, count: map.get(date) ?? 0 }));
    };

    const revenueMap = new Map<string, number>(days.map((d) => [d, 0]));
    for (const b of recentBills) {
      const key = dateKey(b.createdAt);
      if (revenueMap.has(key)) revenueMap.set(key, (revenueMap.get(key) ?? 0) + b.paidAmount);
    }

    const occupancyMap = new Map<string, { total: number; occupied: number }>();
    for (const bed of beds) {
      const cur = occupancyMap.get(bed.type) ?? { total: 0, occupied: 0 };
      cur.total += 1;
      if (bed.isOccupied) cur.occupied += 1;
      occupancyMap.set(bed.type, cur);
    }

    return {
      admissionsByDay: countByDay(admittedPatients.map((p) => p.admittedAt)),
      dischargesByDay: countByDay(dischargedPatients.map((p) => p.dischargedAt)),
      revenueByDay: days.map((date) => ({ date, amount: revenueMap.get(date) ?? 0 })),
      patientsByDepartment: patientsByDepartmentRaw.map((row) => ({
        department: row.department ?? 'General',
        count: row._count.id,
      })),
      patientsByDisease: diseaseRaw
        .filter((r) => r.disease)
        .map((r) => ({ disease: r.disease as string, count: r._count.id })),
      occupancyByType: [...occupancyMap.entries()].map(([type, v]) => ({
        type,
        total: v.total,
        occupied: v.occupied,
      })),
    };
  }
}
