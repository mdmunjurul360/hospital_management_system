// types.ts - TypeScript types describing the data that comes
// from the backend API. These mirror the Prisma models.
export type Role = 'OWNER' | 'ADMIN' | 'DOCTOR' | 'PATIENT';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Doctor {
  id: number;
  userId: number;
  department: string;
  specialization: string;
  qualification: string;
  consultationFee: number;
  phone?: string | null;
  isActive: boolean;
  user: { id: number; name: string; email: string };
}

export interface Bed {
  id: number;
  label: string;
  type: string; // GENERAL | ICU | EMERGENCY | CABIN | OT
  ward: string;
  isOccupied: boolean;
  status: 'FREE' | 'OCCUPIED' | 'CLEANING';
  dailyCharge: number;
  patient?: { id: number; name: string; disease?: string | null } | null;
}

export interface Patient {
  id: number;
  userId?: number | null;
  name: string;
  age: number;
  gender: string;
  phone?: string | null;
  bloodGroup?: string | null;
  address?: string | null;
  disease?: string | null;
  department?: string | null;
  status: string; // ADMITTED | DISCHARGED | OUTPATIENT
  doctorId?: number | null;
  bedId?: number | null;
  admittedAt?: string | null;
  dischargedAt?: string | null;
  doctor?: { id: number; user: { name: string } } | null;
  bed?: Bed | null;
}

export interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  date: string;
  timeSlot: string;
  serialNo: number;
  reason?: string | null;
  status: string; // PENDING | CONFIRMED | COMPLETED | CANCELLED
  doctor?: Doctor;
  patient?: { id: number; name: string; age?: number; gender?: string; phone?: string | null };
}

export interface Prescription {
  id: number;
  doctorId: number;
  patientId: number;
  diagnosis: string;
  medicines: string;
  advice?: string | null;
  createdAt: string;
  doctor?: Doctor;
  patient?: { id: number; name: string };
}

export interface Bill {
  id: number;
  patientId: number;
  description: string;
  amount: number;
  paidAmount: number;
  items?: string | null;
  status: 'PAID' | 'PARTIAL' | 'UNPAID';
  createdAt: string;
  patient?: { name: string };
}

export interface Medicine {
  id: number;
  name: string;
  category: string;
  stockQty: number;
  unit: string;
  price: number;
  expiryDate: string;
  reorderLevel: number;
}

export interface PharmacyOrder {
  id: number;
  patientId: number;
  items: string; // JSON string of [{medicineId,name,qty,price}]
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED';
  note?: string | null;
  billed: boolean;
  createdAt: string;
  patient?: { name: string };
}

export interface LabOrder {
  id: number;
  patientId: number;
  testId: number;
  doctorId?: number | null;
  status: 'ORDERED' | 'SAMPLE_COLLECTED' | 'COMPLETED';
  result?: string | null;
  resultNote?: string | null;
  billed: boolean;
  createdAt: string;
  completedAt?: string | null;
  patient?: { name: string };
  test?: { name: string; price: number; sampleType: string };
  doctor?: { user: { name: string } };
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  userName: string;
  role: string;
  action: string;
  entity: string;
  entityId?: number | null;
  details?: string | null;
  createdAt: string;
}

export interface AmbulanceBooking {
  id: number;
  patientName: string;
  phone: string;
  pickupAddress: string;
  destination?: string | null;
  date: string;
  time: string;
  note?: string | null;
  status: string;
  createdAt?: string;
}

export interface BloodStock {
  id: number;
  bloodGroup: string;
  units: number;
}

export interface Vital {
  id?: number;
  patientId?: number;
  heartRate: number;
  spo2: number;
  temperature: number;
  bloodPressure: string;
  recordedBy?: string;
  createdAt: string;
}

export interface CameraFeed {
  id: number;
  label: string;
  ward: string;
  bedType: string;
  bedStatus: string;
  patientName?: string | null;
  feedStatus: string;
}

export interface ReportData {
  admissionsByDay: { date: string; count: number }[];
  dischargesByDay: { date: string; count: number }[];
  revenueByDay: { date: string; amount: number }[];
  patientsByDepartment: { department: string; count: number }[];
  patientsByDisease: { disease: string; count: number }[];
  occupancyByType: { type: string; total: number; occupied: number }[];
}

export interface OxygenCylinder {
  id: number;
  cylinderType: string;
  quantity: number;
  inUse: number;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
}

export interface LabTest {
  id: number;
  name: string;
  description: string;
  sampleType: string;
  price: number;
}

export interface OwnerStats {
  totalPatients: number;
  admitted: number;
  discharged: number;
  totalDoctors: number;
  activeDoctors: number;
  bedSummary: Record<string, { total: number; occupied: number }>;
  icu: { total: number; occupied: number };
  emergency: { total: number; occupied: number };
  ot: { total: number; occupied: number };
  totalMedicineUnits: number;
  lowStockMedicines: { name: string; stockQty: number; unit: string }[];
  totalOxygenCylinders: number;
  oxygen: { id: number; cylinderType: string; quantity: number }[];
  totalSales: number;
  collectedSales: number;
  outstandingSales: number;
  patientsByDepartment: { department: string; count: number }[];
  recentAdmissions: Patient[];
  oxygenInUse?: number;
  pendingPharmacyOrders?: number;
  pendingLabOrders?: number;
  pendingAmbulance?: number;
  bloodStock?: BloodStock[];
  todayAdmissions?: number;
  todayDischarges?: number;
  todayRevenue?: number;
}
