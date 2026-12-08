// ============================================================
// pages/admin/AdminOverview.tsx - Admin home: quick counts
// (doctors, patients, beds, today's appointments) and the
// latest appointments. Counts are computed in the browser
// from the normal list endpoints.
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Appointment, Bed, Doctor, Patient } from '../../types';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { todayString } from '../../utils/format';

export default function AdminOverview() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/doctors'),
      api.get('/patients'),
      api.get('/beds'),
      api.get('/appointments'),
    ])
      .then(([d, p, b, a]) => {
        setDoctors(d.data);
        setPatients(p.data);
        setBeds(b.data);
        setAppointments(a.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading overview...</p>;

  const today = todayString();
  const todayAppointments = appointments.filter((a) => a.date === today);
  const admitted = patients.filter((p) => p.status === 'ADMITTED').length;
  const occupiedBeds = beds.filter((b) => b.isOccupied).length;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
      <p className="mt-1 text-sm text-slate-500">
        Manage doctors, patients, beds and appointments
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Doctors"
          value={doctors.length}
          subtitle={`${doctors.filter((d) => d.isActive).length} active`}
          icon="✚"
        />
        <StatCard
          title="Patients Admitted"
          value={admitted}
          subtitle={`${patients.length} total patients`}
          icon="⬢"
          accent="bg-sky-100 text-sky-700"
        />
        <StatCard
          title="Beds Occupied"
          value={`${occupiedBeds} / ${beds.length}`}
          subtitle="Across all wards"
          icon="▤"
          accent="bg-amber-100 text-amber-700"
        />
        <StatCard
          title="Today's Appointments"
          value={todayAppointments.length}
          subtitle={`${appointments.length} total bookings`}
          icon="▣"
          accent="bg-violet-100 text-violet-700"
        />
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/admin/doctors" className="card p-5 transition hover:shadow-md">
          <p className="font-bold text-slate-900">Manage Doctors →</p>
          <p className="mt-1 text-sm text-slate-500">
            Add, edit or remove doctor accounts
          </p>
        </Link>
        <Link to="/admin/patients" className="card p-5 transition hover:shadow-md">
          <p className="font-bold text-slate-900">Manage Patients →</p>
          <p className="mt-1 text-sm text-slate-500">
            Admit patients, assign beds, discharge
          </p>
        </Link>
        <Link to="/admin/beds" className="card p-5 transition hover:shadow-md">
          <p className="font-bold text-slate-900">Beds & Wards →</p>
          <p className="mt-1 text-sm text-slate-500">
            See ICU, emergency and ward occupancy
          </p>
        </Link>
        <Link
          to="/admin/appointments"
          className="card p-5 transition hover:shadow-md"
        >
          <p className="font-bold text-slate-900">Appointments →</p>
          <p className="mt-1 text-sm text-slate-500">
            Confirm or cancel patient serials
          </p>
        </Link>
      </div>

      {/* Today's appointments */}
      <div className="card mt-6 overflow-x-auto">
        <h2 className="px-6 pt-5 text-lg font-bold text-slate-900">
          Today's Appointments
        </h2>
        <table className="mt-3 w-full min-w-[640px]">
          <thead>
            <tr className="table-head">
              <th className="table-cell">Serial</th>
              <th className="table-cell">Patient</th>
              <th className="table-cell">Doctor</th>
              <th className="table-cell">Time</th>
              <th className="table-cell">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {todayAppointments.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium">#{a.serialNo}</td>
                <td className="table-cell">{a.patient?.name}</td>
                <td className="table-cell">{a.doctor?.user.name}</td>
                <td className="table-cell">{a.timeSlot}</td>
                <td className="table-cell">
                  <StatusBadge status={a.status} />
                </td>
              </tr>
            ))}
            {todayAppointments.length === 0 && (
              <tr>
                <td className="table-cell text-slate-500" colSpan={5}>
                  No appointments today.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
