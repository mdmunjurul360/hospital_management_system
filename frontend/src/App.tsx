// ============================================================
// App.tsx - All page routes of the website.
//   Public:  /, /doctors, /services, /tests, /ambulance,
//            /blood-bank, /login, /register
//   Owner:   /owner, /owner/reports, /owner/doctors,
//            /owner/patients, /owner/beds, /owner/pharmacy,
//            /owner/billing, /owner/lab, /owner/cameras,
//            /owner/ambulance, /owner/bloodbank, /owner/audit
//   Admin:   /admin, /admin/doctors, /admin/patients,
//            /admin/beds, /admin/appointments,
//            /admin/pharmacy, /admin/billing, /admin/lab,
//            /admin/cameras, /admin/ambulance,
//            /admin/bloodbank, /admin/audit
//   Doctor:  /doctor, /doctor/patients, /doctor/monitoring,
//            /doctor/cameras, /doctor/prescriptions,
//            /doctor/lab
//   Patient: /patient, /patient/book, /patient/appointments,
//            /patient/prescriptions, /patient/pharmacy,
//            /patient/lab, /patient/bills
// ProtectedRoute makes sure only the right role can enter.
// ============================================================
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import DoctorsManager from './components/DoctorsManager';
import PatientsManager from './components/PatientsManager';
import BedMap from './components/BedMap';

import Home from './pages/public/Home';
import Doctors from './pages/public/Doctors';
import Services from './pages/public/Services';
import Tests from './pages/public/Tests';
import Ambulance from './pages/public/Ambulance';
import BloodBank from './pages/public/BloodBank';
import Login from './pages/Login';
import Register from './pages/Register';

import OwnerDashboard from './pages/owner/OwnerDashboard';
import Reports from './pages/owner/Reports';
import AdminOverview from './pages/admin/AdminOverview';
import AdminAppointments from './pages/admin/AdminAppointments';
import PharmacyAdmin from './pages/admin/PharmacyAdmin';
import BillingAdmin from './pages/admin/BillingAdmin';
import AmbulanceAdmin from './pages/admin/AmbulanceAdmin';
import BloodBankAdmin from './pages/admin/BloodBankAdmin';
import AuditLog from './pages/admin/AuditLog';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorPrescriptions from './pages/doctor/DoctorPrescriptions';
import Monitoring from './pages/doctor/Monitoring';
import PatientDashboard from './pages/patient/PatientDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import MyPrescriptions from './pages/patient/MyPrescriptions';
import MyBills from './pages/patient/MyBills';
import PharmacyOrder from './pages/patient/PharmacyOrder';
import LabReports from './pages/LabReports';
import CameraGrid from './pages/CameraGrid';

export default function App() {
  return (
    <Routes>
      {/* ---------- Public website ---------- */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/services" element={<Services />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/ambulance" element={<Ambulance />} />
        <Route path="/blood-bank" element={<BloodBank />} />
      </Route>

      {/* ---------- Auth ---------- */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ---------- Owner dashboard ---------- */}
      <Route
        path="/owner"
        element={
          <ProtectedRoute roles={['OWNER']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OwnerDashboard />} />
        <Route path="reports" element={<Reports />} />
        <Route path="doctors" element={<DoctorsManager canEdit={false} />} />
        <Route path="patients" element={<PatientsManager canEdit={false} />} />
        <Route path="beds" element={<BedMap canEdit={false} />} />
        <Route path="pharmacy" element={<PharmacyAdmin canEdit={false} />} />
        <Route path="billing" element={<BillingAdmin canEdit={false} />} />
        <Route path="lab" element={<LabReports />} />
        <Route path="cameras" element={<CameraGrid />} />
        <Route path="ambulance" element={<AmbulanceAdmin canEdit={false} />} />
        <Route path="bloodbank" element={<BloodBankAdmin canEdit={false} />} />
        <Route path="audit" element={<AuditLog />} />
      </Route>

      {/* ---------- Admin dashboard ---------- */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="doctors" element={<DoctorsManager canEdit={true} />} />
        <Route path="patients" element={<PatientsManager canEdit={true} />} />
        <Route path="beds" element={<BedMap canEdit={true} />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="pharmacy" element={<PharmacyAdmin canEdit={true} />} />
        <Route path="billing" element={<BillingAdmin canEdit={true} />} />
        <Route path="lab" element={<LabReports />} />
        <Route path="cameras" element={<CameraGrid />} />
        <Route path="ambulance" element={<AmbulanceAdmin canEdit={true} />} />
        <Route path="bloodbank" element={<BloodBankAdmin canEdit={true} />} />
        <Route path="audit" element={<AuditLog />} />
      </Route>

      {/* ---------- Doctor dashboard ---------- */}
      <Route
        path="/doctor"
        element={
          <ProtectedRoute roles={['DOCTOR']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DoctorDashboard />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="cameras" element={<CameraGrid />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="lab" element={<LabReports />} />
      </Route>

      {/* ---------- Patient dashboard ---------- */}
      <Route
        path="/patient"
        element={
          <ProtectedRoute roles={['PATIENT']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PatientDashboard />} />
        <Route path="book" element={<BookAppointment />} />
        <Route path="appointments" element={<MyAppointments />} />
        <Route path="prescriptions" element={<MyPrescriptions />} />
        <Route path="pharmacy" element={<PharmacyOrder />} />
        <Route path="lab" element={<LabReports />} />
        <Route path="bills" element={<MyBills />} />
      </Route>

      {/* ---------- Fallback ---------- */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
