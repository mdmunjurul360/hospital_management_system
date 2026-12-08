// ============================================================
// pages/patient/PatientDashboard.tsx - Patient home: next
// appointments, latest prescriptions, unpaid bill summary.
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Appointment, Bill, Prescription } from '../../types';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatTaka, todayString } from '../../utils/format';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/appointments/mine'),
      api.get('/prescriptions/mine'),
      api.get('/bills/mine'),
    ])
      .then(([a, rx, b]) => {
        setAppointments(a.data);
        setPrescriptions(rx.data);
        setBills(b.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading dashboard...</p>;

  const today = todayString();
  const upcoming = appointments.filter(
    (a) => a.date >= today && a.status !== 'CANCELLED',
  );
  const unpaidTotal = bills
    .filter((b) => b.status === 'UNPAID')
    .reduce((sum, b) => sum + b.amount, 0);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome, {user?.name}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Your appointments, prescriptions and bills in one place
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Upcoming Appointments"
          value={upcoming.length}
          subtitle="Serials booked ahead"
          icon="▣"
        />
        <StatCard
          title="My Prescriptions"
          value={prescriptions.length}
          subtitle="From your doctors"
          icon="✎"
          accent="bg-sky-100 text-sky-700"
        />
        <StatCard
          title="Amount Due"
          value={formatTaka(unpaidTotal)}
          subtitle={unpaidTotal > 0 ? 'Please pay at the billing counter' : 'No due bills'}
          icon="৳"
          accent="bg-amber-100 text-amber-700"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/patient/book" className="btn-primary">
          + Book New Appointment
        </Link>
        <Link to="/patient/prescriptions" className="btn-secondary">
          View Prescriptions
        </Link>
        <Link to="/patient/bills" className="btn-secondary">
          View Bills
        </Link>
      </div>

      {/* Upcoming appointments */}
      <div className="card mt-6 overflow-x-auto">
        <h2 className="px-6 pt-5 text-lg font-bold text-slate-900">
          Upcoming Appointments
        </h2>
        <table className="mt-3 w-full min-w-[640px]">
          <thead>
            <tr className="table-head">
              <th className="table-cell">Date</th>
              <th className="table-cell">Serial</th>
              <th className="table-cell">Doctor</th>
              <th className="table-cell">Time</th>
              <th className="table-cell">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {upcoming.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="table-cell">{formatDate(a.date)}</td>
                <td className="table-cell font-medium">#{a.serialNo}</td>
                <td className="table-cell">
                  {a.doctor?.user.name}
                  <span className="block text-xs text-slate-500">
                    {a.doctor?.department}
                  </span>
                </td>
                <td className="table-cell">{a.timeSlot}</td>
                <td className="table-cell">
                  <StatusBadge status={a.status} />
                </td>
              </tr>
            ))}
            {upcoming.length === 0 && (
              <tr>
                <td className="table-cell text-slate-500" colSpan={5}>
                  No upcoming appointments.{' '}
                  <Link
                    to="/patient/book"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    Book one now
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Latest prescription */}
      {prescriptions.length > 0 && (
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Latest Prescription
          </h2>
          <div className="mt-3">
            <p className="font-medium text-slate-900">
              {prescriptions[0].diagnosis}
            </p>
            <p className="text-sm text-slate-500">
              by {prescriptions[0].doctor?.user.name} ·{' '}
              {formatDate(prescriptions[0].createdAt)}
            </p>
            <div className="mt-3 rounded-lg bg-slate-50 p-3">
              {prescriptions[0].medicines.split('\n').map((line, i) => (
                <p key={i} className="text-sm text-slate-700">
                  • {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
