// ============================================================
// seed.ts - Fills the database with realistic DUMMY data so
// the demo looks like a real running hospital.
// Run it with:  npm run prisma:seed
// (It deletes old data first, so it is safe to run again.)
//
// Demo logins (all passwords are: password123)
//   Owner:   owner@carepoint.com
//   Admin:   admin@carepoint.com
//   Doctor:  doctor@carepoint.com   (Dr. Tanvir Ahmed, Cardiology)
//   Patient: patient@carepoint.com  (Rahim Uddin)
// ============================================================
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Aru Care Hospital dummy data...');

  // Clean old data (order matters because of relations)
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.vital.deleteMany();
  await prisma.labOrder.deleteMany();
  await prisma.pharmacyOrder.deleteMany();
  await prisma.ambulanceBooking.deleteMany();
  await prisma.bloodStock.deleteMany();
  await prisma.bill.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.bed.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.oxygenStock.deleteMany();
  await prisma.service.deleteMany();
  await prisma.labTest.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // ---------- Demo login accounts ----------
  const ownerUser = await prisma.user.create({
    data: {
      name: 'Hospital Owner',
      email: 'owner@carepoint.com',
      passwordHash,
      role: 'OWNER',
    },
  });
  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@carepoint.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  // ---------- Doctors (10 across departments) ----------
  const doctorData = [
    { name: 'Dr. Tanvir Ahmed', email: 'doctor@carepoint.com', department: 'Cardiology', specialization: 'Heart Specialist', qualification: 'MBBS, FCPS (Cardiology)', fee: 1200, phone: '01711-000001' },
    { name: 'Dr. Sharmin Akter', email: 'sharmin@carepoint.com', department: 'Medicine', specialization: 'Internal Medicine', qualification: 'MBBS, MD (Medicine)', fee: 1000, phone: '01711-000002' },
    { name: 'Dr. Mahmudul Hasan', email: 'mahmudul@carepoint.com', department: 'Surgery', specialization: 'General & Laparoscopic Surgeon', qualification: 'MBBS, FCPS (Surgery)', fee: 1500, phone: '01711-000003' },
    { name: 'Dr. Farhana Rahman', email: 'farhana@carepoint.com', department: 'Gynecology', specialization: 'Gynecologist & Obstetrician', qualification: 'MBBS, FCPS (Gynae & Obs)', fee: 1200, phone: '01711-000004' },
    { name: 'Dr. Ariful Islam', email: 'ariful@carepoint.com', department: 'Pediatrics', specialization: 'Child Specialist', qualification: 'MBBS, DCH', fee: 800, phone: '01711-000005' },
    { name: 'Dr. Nasrin Sultana', email: 'nasrin@carepoint.com', department: 'Neurology', specialization: 'Neurologist', qualification: 'MBBS, MD (Neurology)', fee: 1500, phone: '01711-000006' },
    { name: 'Dr. Kamrul Hasan', email: 'kamrul@carepoint.com', department: 'Orthopedics', specialization: 'Orthopedic Surgeon', qualification: 'MBBS, MS (Ortho)', fee: 1300, phone: '01711-000007' },
    { name: 'Dr. Shirin Akter', email: 'shirin@carepoint.com', department: 'ENT', specialization: 'ENT Specialist', qualification: 'MBBS, FCPS (ENT)', fee: 900, phone: '01711-000008' },
    { name: 'Dr. Rezaul Karim', email: 'rezaul@carepoint.com', department: 'Dermatology', specialization: 'Skin Specialist', qualification: 'MBBS, DDV', fee: 900, phone: '01711-000009' },
    { name: 'Dr. Imran Hossain', email: 'imran@carepoint.com', department: 'Emergency', specialization: 'Emergency Medicine', qualification: 'MBBS, DEM', fee: 700, phone: '01711-000010' },
  ];

  const doctors = [];
  for (const d of doctorData) {
    const doctor = await prisma.doctor.create({
      data: {
        department: d.department,
        specialization: d.specialization,
        qualification: d.qualification,
        consultationFee: d.fee,
        phone: d.phone,
        isActive: true,
        user: {
          create: {
            name: d.name,
            email: d.email,
            passwordHash,
            role: 'DOCTOR',
          },
        },
      },
    });
    doctors.push(doctor);
  }
  console.log(`Created ${doctors.length} doctors`);

  // ---------- Beds ----------
  const bedData: { label: string; type: string; ward: string }[] = [];
  for (let i = 1; i <= 20; i++)
    bedData.push({ label: `G-${String(i).padStart(2, '0')}`, type: 'GENERAL', ward: 'General Ward A' });
  for (let i = 1; i <= 8; i++)
    bedData.push({ label: `ICU-${String(i).padStart(2, '0')}`, type: 'ICU', ward: 'ICU Ward' });
  for (let i = 1; i <= 6; i++)
    bedData.push({ label: `EM-${String(i).padStart(2, '0')}`, type: 'EMERGENCY', ward: 'Emergency Ward' });
  for (let i = 1; i <= 6; i++)
    bedData.push({ label: `Cabin-${String(i).padStart(2, '0')}`, type: 'CABIN', ward: 'Cabin Block' });
  for (let i = 1; i <= 3; i++)
    bedData.push({ label: `OT-${String(i).padStart(2, '0')}`, type: 'OT', ward: 'Operation Theatre' });

  const dailyChargeByType: Record<string, number> = {
    GENERAL: 2500,
    CABIN: 6000,
    ICU: 18000,
    EMERGENCY: 3000,
    OT: 15000,
  };
  const beds = [];
  for (const b of bedData) {
    beds.push(
      await prisma.bed.create({
        data: { ...b, dailyCharge: dailyChargeByType[b.type] ?? 0, status: 'FREE' },
      }),
    );
  }
  console.log(`Created ${beds.length} beds`);

  const bedByLabel = (label: string) => beds.find((b) => b.label === label)!;

  // ---------- Patients (30) ----------
  // A helper to make admission dates a few days in the past
  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  };

  // Demo patient with login account
  const demoPatientUser = await prisma.user.create({
    data: {
      name: 'Rahim Uddin',
      email: 'patient@carepoint.com',
      passwordHash,
      role: 'PATIENT',
    },
  });

  type PatientSeed = {
    name: string; age: number; gender: string; phone: string;
    bloodGroup: string; address: string; disease: string;
    department: string; status: string; doctorIdx: number;
    bedLabel?: string; admittedDaysAgo?: number; userId?: number;
  };

  const patientData: PatientSeed[] = [
    // Admitted patients (in beds right now)
    { name: 'Rahim Uddin', age: 52, gender: 'Male', phone: '01811-100001', bloodGroup: 'B+', address: 'Mirpur-1, Dhaka', disease: 'Chest pain - under observation', department: 'Cardiology', status: 'ADMITTED', doctorIdx: 0, bedLabel: 'ICU-01', admittedDaysAgo: 2, userId: demoPatientUser.id },
    { name: 'Fatema Begum', age: 45, gender: 'Female', phone: '01811-100002', bloodGroup: 'A+', address: 'Uttara, Dhaka', disease: 'Pneumonia', department: 'Medicine', status: 'ADMITTED', doctorIdx: 1, bedLabel: 'G-01', admittedDaysAgo: 3 },
    { name: 'Abdul Kader', age: 60, gender: 'Male', phone: '01811-100003', bloodGroup: 'O+', address: 'Mohammadpur, Dhaka', disease: 'Appendicitis - post surgery', department: 'Surgery', status: 'ADMITTED', doctorIdx: 2, bedLabel: 'G-02', admittedDaysAgo: 1 },
    { name: 'Shirin Akter', age: 28, gender: 'Female', phone: '01811-100004', bloodGroup: 'AB+', address: 'Banani, Dhaka', disease: 'Pregnancy - delivery care', department: 'Gynecology', status: 'ADMITTED', doctorIdx: 3, bedLabel: 'Cabin-01', admittedDaysAgo: 1 },
    { name: 'Md. Sakib Hasan', age: 9, gender: 'Male', phone: '01811-100005', bloodGroup: 'B-', address: 'Dhanmondi, Dhaka', disease: 'Dengue fever', department: 'Pediatrics', status: 'ADMITTED', doctorIdx: 4, bedLabel: 'G-03', admittedDaysAgo: 4 },
    { name: 'Nurjahan Begum', age: 67, gender: 'Female', phone: '01811-100006', bloodGroup: 'O-', address: 'Old Dhaka', disease: 'Stroke recovery', department: 'Neurology', status: 'ADMITTED', doctorIdx: 5, bedLabel: 'ICU-02', admittedDaysAgo: 5 },
    { name: 'Hasan Mahmud', age: 38, gender: 'Male', phone: '01811-100007', bloodGroup: 'A-', address: 'Gulshan, Dhaka', disease: 'Fractured leg - surgery done', department: 'Orthopedics', status: 'ADMITTED', doctorIdx: 6, bedLabel: 'G-04', admittedDaysAgo: 2 },
    { name: 'Rokeya Sultana', age: 55, gender: 'Female', phone: '01811-100008', bloodGroup: 'B+', address: 'Mirpur-10, Dhaka', disease: 'Diabetes complications', department: 'Medicine', status: 'ADMITTED', doctorIdx: 1, bedLabel: 'G-05', admittedDaysAgo: 6 },
    { name: 'Jahangir Alam', age: 48, gender: 'Male', phone: '01811-100009', bloodGroup: 'O+', address: 'Savar, Dhaka', disease: 'Heart attack - critical', department: 'Cardiology', status: 'ADMITTED', doctorIdx: 0, bedLabel: 'ICU-03', admittedDaysAgo: 1 },
    { name: 'Ayesha Siddiqua', age: 33, gender: 'Female', phone: '01811-100010', bloodGroup: 'A+', address: 'Bashundhara, Dhaka', disease: 'Gallbladder surgery', department: 'Surgery', status: 'ADMITTED', doctorIdx: 2, bedLabel: 'Cabin-02', admittedDaysAgo: 2 },
    { name: 'Tanvir Hossain', age: 25, gender: 'Male', phone: '01811-100011', bloodGroup: 'AB-', address: 'Motijheel, Dhaka', disease: 'Road accident injury', department: 'Emergency', status: 'ADMITTED', doctorIdx: 9, bedLabel: 'EM-01', admittedDaysAgo: 0 },
    { name: 'Momena Khatun', age: 70, gender: 'Female', phone: '01811-100012', bloodGroup: 'B+', address: 'Keraniganj, Dhaka', disease: 'Breathing difficulty', department: 'Emergency', status: 'ADMITTED', doctorIdx: 9, bedLabel: 'EM-02', admittedDaysAgo: 0 },
    { name: 'Shafiqur Rahman', age: 58, gender: 'Male', phone: '01811-100013', bloodGroup: 'O+', address: 'Narayanganj', disease: 'Kidney problem', department: 'Medicine', status: 'ADMITTED', doctorIdx: 1, bedLabel: 'G-06', admittedDaysAgo: 7 },
    { name: 'Priya Das', age: 24, gender: 'Female', phone: '01811-100014', bloodGroup: 'A+', address: 'Wari, Dhaka', disease: 'Tonsil surgery', department: 'ENT', status: 'ADMITTED', doctorIdx: 7, bedLabel: 'G-07', admittedDaysAgo: 1 },
    { name: 'Kazi Nazrul Islam', age: 44, gender: 'Male', phone: '01811-100015', bloodGroup: 'B-', address: 'Gazipur', disease: 'Operation scheduled', department: 'Surgery', status: 'ADMITTED', doctorIdx: 2, bedLabel: 'OT-01', admittedDaysAgo: 0 },
    // Discharged patients
    { name: 'Selina Parvin', age: 39, gender: 'Female', phone: '01811-100016', bloodGroup: 'O+', address: 'Tongi, Gazipur', disease: 'Typhoid fever - recovered', department: 'Medicine', status: 'DISCHARGED', doctorIdx: 1, admittedDaysAgo: 10 },
    { name: 'Mizanur Rahman', age: 51, gender: 'Male', phone: '01811-100017', bloodGroup: 'A+', address: 'Khilgaon, Dhaka', disease: 'Hernia surgery - recovered', department: 'Surgery', status: 'DISCHARGED', doctorIdx: 2, admittedDaysAgo: 12 },
    { name: 'Ruma Akter', age: 30, gender: 'Female', phone: '01811-100018', bloodGroup: 'B+', address: 'Pallabi, Dhaka', disease: 'Normal delivery', department: 'Gynecology', status: 'DISCHARGED', doctorIdx: 3, admittedDaysAgo: 8 },
    { name: 'Arif Chowdhury', age: 36, gender: 'Male', phone: '01811-100019', bloodGroup: 'AB+', address: 'Badda, Dhaka', disease: 'Skin infection - treated', department: 'Dermatology', status: 'DISCHARGED', doctorIdx: 8, admittedDaysAgo: 9 },
    { name: 'Shahida Begum', age: 62, gender: 'Female', phone: '01811-100020', bloodGroup: 'O-', address: 'Jatrabari, Dhaka', disease: 'High blood pressure - controlled', department: 'Cardiology', status: 'DISCHARGED', doctorIdx: 0, admittedDaysAgo: 14 },
    // Outpatients (came for checkup / appointments only)
    { name: 'Imran Khan', age: 29, gender: 'Male', phone: '01811-100021', bloodGroup: 'B+', address: 'Farmgate, Dhaka', disease: 'Regular checkup', department: 'Medicine', status: 'OUTPATIENT', doctorIdx: 1 },
    { name: 'Nusrat Jahan', age: 26, gender: 'Female', phone: '01811-100022', bloodGroup: 'A-', address: 'Shyamoli, Dhaka', disease: 'Migraine', department: 'Neurology', status: 'OUTPATIENT', doctorIdx: 5 },
    { name: 'Rasel Ahmed', age: 34, gender: 'Male', phone: '01811-100023', bloodGroup: 'O+', address: 'Mirpur-2, Dhaka', disease: 'Back pain', department: 'Orthopedics', status: 'OUTPATIENT', doctorIdx: 6 },
    { name: 'Tania Rahman', age: 31, gender: 'Female', phone: '01811-100024', bloodGroup: 'AB+', address: 'Mohakhali, Dhaka', disease: 'Skin allergy', department: 'Dermatology', status: 'OUTPATIENT', doctorIdx: 8 },
    { name: 'Fahim Faisal', age: 22, gender: 'Male', phone: '01811-100025', bloodGroup: 'B-', address: 'Ashulia, Savar', disease: 'Ear infection', department: 'ENT', status: 'OUTPATIENT', doctorIdx: 7 },
    { name: 'Sabina Yasmin', age: 41, gender: 'Female', phone: '01811-100026', bloodGroup: 'O+', address: 'Uttara, Dhaka', disease: 'Thyroid checkup', department: 'Medicine', status: 'OUTPATIENT', doctorIdx: 1 },
    { name: 'Omar Faruk', age: 47, gender: 'Male', phone: '01811-100027', bloodGroup: 'A+', address: 'Rampura, Dhaka', disease: 'Chest discomfort', department: 'Cardiology', status: 'OUTPATIENT', doctorIdx: 0 },
    { name: 'Laila Arjumand', age: 35, gender: 'Female', phone: '01811-100028', bloodGroup: 'B+', address: 'Dhanmondi, Dhaka', disease: 'Pregnancy checkup', department: 'Gynecology', status: 'OUTPATIENT', doctorIdx: 3 },
    { name: 'Sajib Hossain', age: 12, gender: 'Male', phone: '01811-100029', bloodGroup: 'O-', address: 'Savar, Dhaka', disease: 'Fever and cough', department: 'Pediatrics', status: 'OUTPATIENT', doctorIdx: 4 },
    { name: 'Nasima Akter', age: 50, gender: 'Female', phone: '01811-100030', bloodGroup: 'AB-', address: 'Old Dhaka', disease: 'Joint pain', department: 'Orthopedics', status: 'OUTPATIENT', doctorIdx: 6 },
  ];

  const patients = [];
  for (const p of patientData) {
    const bed = p.bedLabel ? bedByLabel(p.bedLabel) : null;
    const patient = await prisma.patient.create({
      data: {
        name: p.name,
        age: p.age,
        gender: p.gender,
        phone: p.phone,
        bloodGroup: p.bloodGroup,
        address: p.address,
        disease: p.disease,
        department: p.department,
        status: p.status,
        doctorId: doctors[p.doctorIdx].id,
        bedId: bed ? bed.id : null,
        userId: p.userId ?? null,
        admittedAt: p.admittedDaysAgo !== undefined ? daysAgo(p.admittedDaysAgo) : null,
        dischargedAt: p.status === 'DISCHARGED' ? daysAgo(2) : null,
      },
    });
    // Mark the bed as occupied for admitted patients
    if (bed) {
      await prisma.bed.update({
        where: { id: bed.id },
        data: { isOccupied: true, status: 'OCCUPIED' },
      });
    }
    patients.push(patient);
  }
  console.log(`Created ${patients.length} patients`);

  // Two beds are being cleaned right now (demo for bed status)
  await prisma.bed.update({
    where: { id: bedByLabel('G-08').id },
    data: { status: 'CLEANING', isOccupied: false },
  });
  await prisma.bed.update({
    where: { id: bedByLabel('Cabin-03').id },
    data: { status: 'CLEANING', isOccupied: false },
  });

  // ---------- Appointments (today + upcoming) ----------
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const dayAfter = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const appointmentData = [
    // Today's appointments for Dr. Tanvir (demo doctor)
    { patientIdx: 26, doctorIdx: 0, date: today, timeSlot: '10:00 AM', reason: 'Chest discomfort follow-up', status: 'CONFIRMED' },
    { patientIdx: 0, doctorIdx: 0, date: today, timeSlot: '10:30 AM', reason: 'ICU review', status: 'CONFIRMED' },
    { patientIdx: 19, doctorIdx: 0, date: today, timeSlot: '11:00 AM', reason: 'Blood pressure check', status: 'PENDING' },
    // Other doctors today
    { patientIdx: 20, doctorIdx: 1, date: today, timeSlot: '10:00 AM', reason: 'Regular checkup', status: 'CONFIRMED' },
    { patientIdx: 25, doctorIdx: 1, date: today, timeSlot: '10:30 AM', reason: 'Thyroid report review', status: 'PENDING' },
    { patientIdx: 21, doctorIdx: 5, date: today, timeSlot: '12:00 PM', reason: 'Migraine follow-up', status: 'CONFIRMED' },
    { patientIdx: 22, doctorIdx: 6, date: today, timeSlot: '01:00 PM', reason: 'Back pain', status: 'PENDING' },
    // Upcoming
    { patientIdx: 23, doctorIdx: 8, date: tomorrow, timeSlot: '11:00 AM', reason: 'Skin allergy', status: 'PENDING' },
    { patientIdx: 24, doctorIdx: 7, date: tomorrow, timeSlot: '12:00 PM', reason: 'Ear infection', status: 'CONFIRMED' },
    { patientIdx: 27, doctorIdx: 3, date: tomorrow, timeSlot: '10:00 AM', reason: 'Pregnancy checkup', status: 'CONFIRMED' },
    { patientIdx: 28, doctorIdx: 4, date: dayAfter, timeSlot: '10:30 AM', reason: 'Fever and cough', status: 'PENDING' },
    { patientIdx: 29, doctorIdx: 6, date: dayAfter, timeSlot: '11:30 AM', reason: 'Joint pain', status: 'PENDING' },
    // Demo patient (Rahim Uddin) appointments - visible in patient dashboard
    { patientIdx: 0, doctorIdx: 0, date: tomorrow, timeSlot: '09:30 AM', reason: 'Post-ICU follow-up', status: 'CONFIRMED' },
    { patientIdx: 0, doctorIdx: 1, date: dayAfter, timeSlot: '10:00 AM', reason: 'General medicine review', status: 'PENDING' },
  ];

  // Serial numbers: count per doctor+date
  const serialCounter = new Map<string, number>();
  for (const a of appointmentData) {
    const key = `${a.doctorIdx}-${a.date}`;
    const serial = (serialCounter.get(key) ?? 0) + 1;
    serialCounter.set(key, serial);
    await prisma.appointment.create({
      data: {
        patientId: patients[a.patientIdx].id,
        doctorId: doctors[a.doctorIdx].id,
        date: a.date,
        timeSlot: a.timeSlot,
        reason: a.reason,
        status: a.status,
        serialNo: serial,
      },
    });
  }
  console.log(`Created ${appointmentData.length} appointments`);

  // ---------- Prescriptions ----------
  const prescriptionData = [
    { patientIdx: 0, doctorIdx: 0, diagnosis: 'Acute chest pain - cardiac observation', medicines: 'Tab. Ecosprin 75mg - 0+1+0 (30 days)\nTab. Atorva 10mg - 0+0+1 (30 days)\nTab. Napa 500mg - 1+1+1 (3 days, if pain)', advice: 'Complete bed rest. Low salt diet. Report immediately if chest pain increases.' },
    { patientIdx: 1, doctorIdx: 1, diagnosis: 'Pneumonia', medicines: 'Tab. Cefixime 200mg - 1+0+1 (7 days)\nSyp. Ambroxol - 2 tsp 3 times daily (5 days)\nTab. Napa 500mg - 1+1+1 (3 days)', advice: 'Drink plenty of water. Steam inhalation twice daily.' },
    { patientIdx: 4, doctorIdx: 4, diagnosis: 'Dengue fever', medicines: 'Syp. Paracetamol - 1 tsp every 6 hours (3 days)\nORS saline - as needed', advice: 'Monitor platelet count daily. Avoid aspirin/ibuprofen.' },
    { patientIdx: 7, doctorIdx: 1, diagnosis: 'Type 2 Diabetes', medicines: 'Tab. Metformin 500mg - 1+0+1 (30 days)\nTab. Glimepiride 2mg - 1+0+0 (30 days)', advice: 'Avoid sugar and sweet foods. Walk 30 minutes daily. Check sugar weekly.' },
    { patientIdx: 20, doctorIdx: 1, diagnosis: 'General weakness', medicines: 'Cap. Multivitamin - 1+0+0 (30 days)\nTab. Napa Extra - 1+1+1 (2 days)', advice: 'Balanced diet and proper sleep.' },
    { patientIdx: 21, doctorIdx: 5, diagnosis: 'Migraine', medicines: 'Tab. Tolfenamic Acid 200mg - 1 tab during attack\nTab. Propranolol 10mg - 1+0+1 (30 days)', advice: 'Avoid bright light during attack. Maintain regular sleep schedule.' },
    { patientIdx: 22, doctorIdx: 6, diagnosis: 'Lower back pain (muscle strain)', medicines: 'Tab. Aceclofenac 100mg - 1+0+1 (5 days, after food)\nGel. Diclofenac - apply 3 times daily', advice: 'Hot compress. Avoid heavy lifting for 2 weeks.' },
    { patientIdx: 23, doctorIdx: 8, diagnosis: 'Allergic dermatitis', medicines: 'Tab. Fexofenadine 120mg - 0+0+1 (10 days)\nCream. Hydrocortisone 1% - apply twice daily (7 days)', advice: 'Avoid dust and new cosmetics. Keep skin moisturized.' },
    { patientIdx: 26, doctorIdx: 0, diagnosis: 'Chest discomfort - ECG normal', medicines: 'Tab. Omeprazole 20mg - 1+0+0 (14 days, before food)', advice: 'Avoid spicy food. Do a treadmill test next visit.' },
    { patientIdx: 28, doctorIdx: 4, diagnosis: 'Viral fever and cough', medicines: 'Syp. Paracetamol - 1 tsp every 6 hours (3 days)\nSyp. Ambroxol - 1 tsp 3 times daily (5 days)', advice: 'Plenty of fluids. Return if fever lasts more than 3 days.' },
  ];

  for (const rx of prescriptionData) {
    await prisma.prescription.create({
      data: {
        patientId: patients[rx.patientIdx].id,
        doctorId: doctors[rx.doctorIdx].id,
        diagnosis: rx.diagnosis,
        medicines: rx.medicines,
        advice: rx.advice,
      },
    });
  }
  console.log(`Created ${prescriptionData.length} prescriptions`);

  // ---------- Medicines (pharmacy stock) ----------
  const medicineData = [
    { name: 'Napa 500mg', category: 'Tablet', stockQty: 2500, unit: 'pcs', price: 1.2 },
    { name: 'Napa Extra', category: 'Tablet', stockQty: 1800, unit: 'pcs', price: 2.0 },
    { name: 'Seclo 20mg (Omeprazole)', category: 'Capsule', stockQty: 1200, unit: 'pcs', price: 6.5 },
    { name: 'Cefixime 200mg', category: 'Tablet', stockQty: 450, unit: 'pcs', price: 35 },
    { name: 'Azithromycin 500mg', category: 'Tablet', stockQty: 38, unit: 'pcs', price: 45 }, // low stock
    { name: 'Metformin 500mg', category: 'Tablet', stockQty: 2000, unit: 'pcs', price: 3 },
    { name: 'Atorva 10mg', category: 'Tablet', stockQty: 900, unit: 'pcs', price: 8 },
    { name: 'Ecosprin 75mg', category: 'Tablet', stockQty: 1500, unit: 'pcs', price: 1.5 },
    { name: 'Fexofenadine 120mg', category: 'Tablet', stockQty: 700, unit: 'pcs', price: 12 },
    { name: 'Aceclofenac 100mg', category: 'Tablet', stockQty: 650, unit: 'pcs', price: 9 },
    { name: 'Paracetamol Syrup 100ml', category: 'Syrup', stockQty: 220, unit: 'bottle', price: 55 },
    { name: 'Ambroxol Syrup 100ml', category: 'Syrup', stockQty: 45, unit: 'bottle', price: 65 }, // low stock
    { name: 'Normal Saline 500ml', category: 'IV Fluid', stockQty: 340, unit: 'bag', price: 95 },
    { name: 'Dextrose 5% 500ml', category: 'IV Fluid', stockQty: 280, unit: 'bag', price: 105 },
    { name: 'Ceftriaxone 1g Injection', category: 'Injection', stockQty: 180, unit: 'vial', price: 220 },
    { name: 'Insulin (Mixtard) 10ml', category: 'Injection', stockQty: 60, unit: 'vial', price: 480 },
    { name: 'ORS Saline (Oral)', category: 'Powder', stockQty: 3000, unit: 'packet', price: 8 },
    { name: 'Hydrocortisone Cream 1%', category: 'Cream', stockQty: 25, unit: 'tube', price: 85 }, // low stock
    { name: 'Diclofenac Gel', category: 'Gel', stockQty: 140, unit: 'tube', price: 120 },
    { name: 'Multivitamin Capsule', category: 'Capsule', stockQty: 1100, unit: 'pcs', price: 7 },
  ];
  const medicines = [];
  for (const m of medicineData) {
    medicines.push(
      await prisma.medicine.create({
        data: { ...m, expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
      }),
    );
  }
  const medByName = (name: string) => medicines.find((m) => m.name === name)!;
  console.log(`Created ${medicineData.length} medicines`);

  // ---------- Oxygen stock ----------
  const oxygenData = [
    { cylinderType: 'Large Cylinder (40L)', quantity: 42, inUse: 12 },
    { cylinderType: 'Medium Cylinder (10L)', quantity: 68, inUse: 20 },
    { cylinderType: 'Small Cylinder (2L)', quantity: 25, inUse: 5 },
  ];
  for (const o of oxygenData) {
    await prisma.oxygenStock.create({ data: o });
  }
  console.log('Created oxygen stock');

  // ---------- Bills ----------
  const billData = [
    { patientIdx: 0, description: 'ICU charge (2 days)', amount: 36000, status: 'UNPAID' },
    { patientIdx: 0, description: 'Lab tests (CBC, ECG, Troponin)', amount: 4500, status: 'PAID' },
    { patientIdx: 1, description: 'General bed charge (3 days)', amount: 7500, status: 'UNPAID' },
    { patientIdx: 2, description: 'Appendicitis surgery package', amount: 55000, status: 'PAID' },
    { patientIdx: 3, description: 'Cabin charge + delivery care', amount: 42000, status: 'PAID' },
    { patientIdx: 4, description: 'Pediatric ward (4 days) + tests', amount: 12800, status: 'UNPAID' },
    { patientIdx: 5, description: 'ICU charge (5 days)', amount: 90000, status: 'UNPAID' },
    { patientIdx: 6, description: 'Orthopedic surgery + implant', amount: 85000, status: 'PAID' },
    { patientIdx: 8, description: 'ICU charge (1 day) + emergency care', amount: 28000, status: 'UNPAID' },
    { patientIdx: 9, description: 'Gallbladder surgery package', amount: 65000, status: 'PAID' },
    { patientIdx: 15, description: 'General bed (5 days) + medicine', amount: 18500, status: 'PAID' },
    { patientIdx: 16, description: 'Hernia surgery package', amount: 48000, status: 'PAID' },
    { patientIdx: 17, description: 'Normal delivery package', amount: 25000, status: 'PAID' },
    { patientIdx: 19, description: 'Cardiology consultation + ECG', amount: 2700, status: 'PAID' },
    { patientIdx: 20, description: 'Medicine consultation', amount: 1000, status: 'PAID' },
  ];
  for (const b of billData) {
    const isPartial = b.description === 'General bed charge (3 days)';
    await prisma.bill.create({
      data: {
        patientId: patients[b.patientIdx].id,
        description: b.description,
        amount: b.amount,
        status: isPartial ? 'PARTIAL' : b.status,
        paidAmount: isPartial ? 3000 : b.status === 'PAID' ? b.amount : 0,
      },
    });
  }
  console.log(`Created ${billData.length} bills`);

  // ---------- Public services ----------
  const serviceData = [
    { name: '24/7 Emergency Care', description: 'Round-the-clock emergency department with trauma care, ambulance support and ICU backup.', price: 0 },
    { name: 'Intensive Care Unit (ICU)', description: '8-bed ICU with ventilator support and continuous monitoring by specialist doctors.', price: 18000 },
    { name: 'Operation Theatre', description: '3 modern operation theatres for general, laparoscopic and orthopedic surgeries.', price: 0 },
    { name: 'Diagnostic Lab', description: 'In-house pathology lab with same-day reports for most blood and urine tests.', price: 0 },
    { name: 'Pharmacy (24/7)', description: 'In-house pharmacy open day and night with all essential medicines.', price: 0 },
    { name: 'Maternity & Delivery Care', description: 'Safe normal and caesarean delivery with experienced gynecologists and cabin facilities.', price: 25000 },
    { name: 'Health Checkup Packages', description: 'Full-body health screening packages for men and women above 30.', price: 5500 },
    { name: 'Ambulance Service', description: '24/7 ambulance service within Dhaka city with oxygen support.', price: 1500 },
  ];
  for (const s of serviceData) await prisma.service.create({ data: s });
  console.log(`Created ${serviceData.length} services`);

  // ---------- Lab tests ----------
  const testData = [
    { name: 'CBC (Complete Blood Count)', description: 'Checks hemoglobin, WBC, platelet and other blood components.', sampleType: 'Blood', price: 400 },
    { name: 'Blood Sugar (Fasting)', description: 'Measures glucose level after fasting - for diabetes screening.', sampleType: 'Blood', price: 250 },
    { name: 'HbA1c', description: 'Average blood sugar of last 3 months - diabetes monitoring.', sampleType: 'Blood', price: 900 },
    { name: 'Lipid Profile', description: 'Cholesterol, triglycerides, HDL and LDL levels.', sampleType: 'Blood', price: 1100 },
    { name: 'Liver Function Test (LFT)', description: 'Checks liver enzymes and overall liver health.', sampleType: 'Blood', price: 1200 },
    { name: 'Kidney Function Test (KFT)', description: 'Creatinine, urea and electrolytes for kidney health.', sampleType: 'Blood', price: 1100 },
    { name: 'Urine R/E', description: 'Routine urine examination for infection and kidney issues.', sampleType: 'Urine', price: 300 },
    { name: 'ECG', description: 'Electrocardiogram - checks heart rhythm and function.', sampleType: 'None', price: 500 },
    { name: 'Chest X-Ray', description: 'X-ray imaging of lungs and chest.', sampleType: 'None', price: 700 },
    { name: 'Dengue NS1 Antigen', description: 'Early dengue detection test (first 5 days of fever).', sampleType: 'Blood', price: 800 },
    { name: 'Thyroid Profile (TSH, T3, T4)', description: 'Checks thyroid hormone levels.', sampleType: 'Blood', price: 1500 },
    { name: 'USG of Whole Abdomen', description: 'Ultrasound scan of abdomen organs.', sampleType: 'None', price: 1800 },
  ];
  const labTests = [];
  for (const t of testData) labTests.push(await prisma.labTest.create({ data: t }));
  console.log(`Created ${testData.length} lab tests`);
  const testByName = (name: string) => labTests.find((t) => t.name === name)!;

  // ---------- Pharmacy orders ----------
  const makeOrderItems = (list: { name: string; qty: number }[]) => {
    const items = list.map((i) => {
      const med = medByName(i.name);
      return { medicineId: med.id, name: med.name, price: med.price, qty: i.qty };
    });
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return { items: JSON.stringify(items), total };
  };

  const pharmacyOrderData = [
    { patientIdx: 0, status: 'DELIVERED', list: [{ name: 'Napa 500mg', qty: 10 }, { name: 'Seclo 20mg (Omeprazole)', qty: 14 }] },
    { patientIdx: 1, status: 'CONFIRMED', list: [{ name: 'Cefixime 200mg', qty: 14 }, { name: 'Ambroxol Syrup 100ml', qty: 1 }] },
    { patientIdx: 4, status: 'PENDING', list: [{ name: 'Paracetamol Syrup 100ml', qty: 2 }, { name: 'ORS Saline (Oral)', qty: 10 }] },
    { patientIdx: 8, status: 'DELIVERED', list: [{ name: 'Ecosprin 75mg', qty: 30 }, { name: 'Atorva 10mg', qty: 30 }] },
  ];
  for (const o of pharmacyOrderData) {
    const { items, total } = makeOrderItems(o.list);
    await prisma.pharmacyOrder.create({
      data: {
        patientId: patients[o.patientIdx].id,
        items,
        totalAmount: total,
        status: o.status,
        billed: false,
      },
    });
  }
  console.log(`Created ${pharmacyOrderData.length} pharmacy orders`);

  // ---------- Lab orders ----------
  const labOrderData = [
    { patientIdx: 0, testName: 'CBC (Complete Blood Count)', status: 'COMPLETED', result: 'Hb 13.2 g/dL, WBC 8,100, Platelet 2,45,000 — within normal range' },
    { patientIdx: 0, testName: 'ECG', status: 'COMPLETED', result: 'Sinus rhythm, no acute ST changes' },
    { patientIdx: 1, testName: 'Chest X-Ray', status: 'ORDERED', result: null },
    { patientIdx: 4, testName: 'Dengue NS1 Antigen', status: 'COMPLETED', result: 'NS1 Antigen: Positive' },
    { patientIdx: 26, testName: 'Lipid Profile', status: 'SAMPLE_COLLECTED', result: null },
  ];
  for (const lo of labOrderData) {
    const patient = patients[lo.patientIdx];
    await prisma.labOrder.create({
      data: {
        patientId: patient.id,
        testId: testByName(lo.testName).id,
        doctorId: patient.doctorId,
        status: lo.status,
        result: lo.result,
        billed: false,
        completedAt: lo.status === 'COMPLETED' ? new Date() : null,
      },
    });
  }
  console.log(`Created ${labOrderData.length} lab orders`);

  // ---------- Vitals (2 per admitted patient) ----------
  const hoursAgo = (n: number) => new Date(Date.now() - n * 60 * 60 * 1000);
  const bpOptions = ['120/80', '118/76', '130/85', '110/70', '125/82', '115/75', '128/84'];
  const admittedPatients = patients.filter((p) => p.status === 'ADMITTED');
  let vitalCount = 0;
  for (let i = 0; i < admittedPatients.length; i++) {
    const p = admittedPatients[i];
    for (const [j, h] of [6, 1].entries()) {
      await prisma.vital.create({
        data: {
          patientId: p.id,
          heartRate: 68 + ((i * 7 + j * 5) % 35),
          spo2: 94 + ((i + j) % 6),
          temperature: Math.round((36.4 + ((i * 3 + j * 2) % 18) / 10) * 10) / 10,
          bloodPressure: bpOptions[(i + j) % bpOptions.length],
          recordedBy: j === 0 ? 'Nurse Rahman' : 'Dr. Tanvir Ahmed',
          createdAt: hoursAgo(h),
        },
      });
      vitalCount++;
    }
  }
  console.log(`Created ${vitalCount} vitals`);

  // ---------- Notifications ----------
  const demoDoctorUser = await prisma.user.findUnique({ where: { email: 'doctor@carepoint.com' } });
  const notificationData = [
    { userId: ownerUser.id, title: 'Low stock alert', message: 'Azithromycin 500mg is low: only 38 pcs left.', type: 'WARNING' },
    { userId: adminUser.id, title: 'New pharmacy order pending', message: 'A pharmacy order is waiting for confirmation.', type: 'INFO' },
    { userId: demoDoctorUser!.id, title: 'New appointment booked', message: 'A patient booked an appointment with you.', type: 'INFO' },
    { userId: demoPatientUser.id, title: 'Lab report ready', message: 'Your lab report is ready.', type: 'SUCCESS' },
    { userId: demoPatientUser.id, title: 'Bill due', message: 'A bill of ৳36,000 is due.', type: 'WARNING' },
  ];
  for (const n of notificationData) {
    await prisma.notification.create({ data: n });
  }
  console.log(`Created ${notificationData.length} notifications`);

  // ---------- Audit logs ----------
  const auditData = [
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'ADMIT', entity: 'Patient', details: 'Admitted Rahim Uddin to ICU-01', days: 2 },
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'ADMIT', entity: 'Patient', details: 'Admitted Fatema Begum to G-01', days: 3 },
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'DISCHARGE', entity: 'Patient', details: 'Discharged Selina Parvin', days: 2 },
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'BILL_PAYMENT', entity: 'Bill', details: 'Paid ৳55,000 for appendicitis surgery package', days: 1 },
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'BILL_PAYMENT', entity: 'Bill', details: 'Partial payment ৳3,000 received', days: 1 },
    { userId: ownerUser.id, userName: 'Hospital Owner', role: 'OWNER', action: 'STOCK_UPDATE', entity: 'Medicine', details: 'Updated medicine stock levels', days: 1 },
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'ORDER_STATUS', entity: 'PharmacyOrder', details: 'PENDING -> CONFIRMED', days: 0 },
    { userId: adminUser.id, userName: 'System Admin', role: 'ADMIN', action: 'ORDER_STATUS', entity: 'PharmacyOrder', details: 'CONFIRMED -> DELIVERED', days: 0 },
  ];
  for (const a of auditData) {
    await prisma.auditLog.create({
      data: {
        userId: a.userId,
        userName: a.userName,
        role: a.role,
        action: a.action,
        entity: a.entity,
        details: a.details,
        createdAt: daysAgo(a.days),
      },
    });
  }
  console.log(`Created ${auditData.length} audit logs`);

  // ---------- Ambulance bookings ----------
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const ambulanceData = [
    { patientName: 'Md. Rafiqul Islam', phone: '01712-345678', pickupAddress: 'House 12, Road 5, Mirpur-1, Dhaka', date: tomorrow, time: '09:00 AM', status: 'PENDING', note: 'Patient cannot walk, needs stretcher' },
    { patientName: 'Shirin Akter', phone: '01819-876543', pickupAddress: 'Flat 7B, Uttara Sector 11, Dhaka', date: today, time: '02:30 PM', status: 'CONFIRMED', note: null },
    { patientName: 'Abdul Malek', phone: '01911-112233', pickupAddress: 'Village Charpara, Savar, Dhaka', date: yesterday, time: '11:00 AM', status: 'COMPLETED', note: 'Oxygen support needed' },
  ];
  for (const a of ambulanceData) {
    await prisma.ambulanceBooking.create({ data: a });
  }
  console.log(`Created ${ambulanceData.length} ambulance bookings`);

  // ---------- Blood stock ----------
  const bloodData = [
    { bloodGroup: 'A+', units: 12 },
    { bloodGroup: 'A-', units: 4 },
    { bloodGroup: 'B+', units: 15 },
    { bloodGroup: 'B-', units: 3 },
    { bloodGroup: 'AB+', units: 6 },
    { bloodGroup: 'AB-', units: 2 },
    { bloodGroup: 'O+', units: 18 },
    { bloodGroup: 'O-', units: 5 },
  ];
  for (const b of bloodData) {
    await prisma.bloodStock.create({ data: b });
  }
  console.log(`Created ${bloodData.length} blood stock rows`);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
