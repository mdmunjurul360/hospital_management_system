// ============================================================
// app.module.ts - The root module. It connects all feature
// modules (auth, doctors, patients, ...) into one application.
// ============================================================
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { DoctorsModule } from './doctors/doctors.module';
import { PatientsModule } from './patients/patients.module';
import { BedsModule } from './beds/beds.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { BillsModule } from './bills/bills.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PublicModule } from './public/public.module';
import { PharmacyModule } from './pharmacy/pharmacy.module';
import { LabModule } from './lab/lab.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditModule } from './audit/audit.module';
import { AmbulanceModule } from './ambulance/ambulance.module';
import { BloodbankModule } from './bloodbank/bloodbank.module';
import { MonitoringModule } from './monitoring/monitoring.module';

@Module({
  imports: [
    PrismaModule, // database access (available everywhere)
    CommonModule, // audit + notifications (available everywhere)
    AuthModule, // login / register
    DoctorsModule, // doctor management
    PatientsModule, // patient management
    BedsModule, // bed / ward management
    AppointmentsModule, // serial booking
    PrescriptionsModule, // doctor prescriptions
    BillsModule, // patient bills
    DashboardModule, // owner statistics
    PublicModule, // public website data (no login needed)
    PharmacyModule, // medicines, orders, oxygen
    LabModule, // lab test orders & results
    NotificationsModule, // in-app notifications
    AuditModule, // audit log viewer
    AmbulanceModule, // ambulance bookings (public request)
    BloodbankModule, // blood stock (public view)
    MonitoringModule, // doctor monitoring + vitals + cameras
  ],
})
export class AppModule {}
