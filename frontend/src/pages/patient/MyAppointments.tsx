// ============================================================
// pages/patient/MyAppointments.tsx - All appointments booked
// by the logged-in patient.
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Appointment } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/appointments/mine')
      .then((res) => setAppointments(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">
            {appointments.length} appointments booked
          </p>
        </div>
        <Link to="/patient/book" className="btn-primary">
          + Book New
        </Link>
      </div>

      {loading ? (
        <p className="mt-8 text-slate-500">Loading appointments...</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Date</th>
                <th className="table-cell">Serial</th>
                <th className="table-cell">Doctor</th>
                <th className="table-cell">Time</th>
                <th className="table-cell">Reason</th>
                <th className="table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="table-cell">{formatDate(a.date)}</td>
                  <td className="table-cell font-medium">#{a.serialNo}</td>
                  <td className="table-cell">
                    {a.doctor?.user.name}
                    <span className="block text-xs text-slate-500">
                      {a.doctor?.specialization} · {a.doctor?.department}
                    </span>
                  </td>
                  <td className="table-cell">{a.timeSlot}</td>
                  <td className="table-cell">{a.reason ?? '-'}</td>
                  <td className="table-cell">
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr>
                  <td className="table-cell text-slate-500" colSpan={6}>
                    You have not booked any appointments yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
