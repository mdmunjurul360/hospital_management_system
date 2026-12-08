// ============================================================
// pages/doctor/DoctorDashboard.tsx - Doctor home: today's
// appointment serials, my admitted patients, quick links.
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Appointment, Patient } from '../../types';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [myPatients, setMyPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/appointments/today'), api.get('/patients/mine')])
      .then(([a, p]) => {
        setTodayAppointments(a.data);
        setMyPatients(p.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading dashboard...</p>;

  const admitted = myPatients.filter((p) => p.status === 'ADMITTED');

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome, {user?.name}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Here is your schedule and patients for today
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Today's Appointments"
          value={todayAppointments.length}
          subtitle="Serials booked for today"
          icon="▣"
        />
        <StatCard
          title="My Admitted Patients"
          value={admitted.length}
          subtitle="Currently under your care"
          icon="⬢"
          accent="bg-sky-100 text-sky-700"
        />
        <StatCard
          title="Total My Patients"
          value={myPatients.length}
          subtitle="All patients assigned to you"
          icon="☰"
          accent="bg-amber-100 text-amber-700"
        />
      </div>

      {/* Today's serials */}
      <div className="card mt-6 overflow-x-auto">
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 className="text-lg font-bold text-slate-900">
            Today's Serials
          </h2>
          <Link to="/doctor/prescriptions" className="btn-primary">
            + Write Prescription
          </Link>
        </div>
        <table className="mt-3 w-full min-w-[640px]">
          <thead>
            <tr className="table-head">
              <th className="table-cell">Serial</th>
              <th className="table-cell">Patient</th>
              <th className="table-cell">Time</th>
              <th className="table-cell">Reason</th>
              <th className="table-cell">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {todayAppointments.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium">#{a.serialNo}</td>
                <td className="table-cell">
                  {a.patient?.name}
                  <span className="block text-xs text-slate-500">
                    {a.patient?.age} yrs · {a.patient?.gender}
                  </span>
                </td>
                <td className="table-cell">{a.timeSlot}</td>
                <td className="table-cell">{a.reason ?? '-'}</td>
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

      {/* Admitted patients under my care */}
      <div className="card mt-6 overflow-x-auto">
        <h2 className="px-6 pt-5 text-lg font-bold text-slate-900">
          My Admitted Patients
        </h2>
        <table className="mt-3 w-full min-w-[640px]">
          <thead>
            <tr className="table-head">
              <th className="table-cell">Patient</th>
              <th className="table-cell">Disease</th>
              <th className="table-cell">Bed</th>
              <th className="table-cell">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {admitted.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium text-slate-900">
                  {p.name}
                </td>
                <td className="table-cell">{p.disease ?? '-'}</td>
                <td className="table-cell">{p.bed?.label ?? '-'}</td>
                <td className="table-cell">
                  <StatusBadge status={p.status} />
                </td>
              </tr>
            ))}
            {admitted.length === 0 && (
              <tr>
                <td className="table-cell text-slate-500" colSpan={4}>
                  No admitted patients right now.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
