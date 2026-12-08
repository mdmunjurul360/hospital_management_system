// ============================================================
// pages/admin/AdminAppointments.tsx - All appointments with
// status management (confirm / complete / cancel).
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Appointment } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  const load = () => {
    setLoading(true);
    api
      .get('/appointments')
      .then((res) => setAppointments(res.data))
      .catch(() => setError('Failed to load appointments.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const changeStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a)),
      );
    } catch {
      setError('Failed to update status.');
    }
  };

  const filtered =
    filter === 'ALL'
      ? appointments
      : appointments.filter((a) => a.status === filter);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
      <p className="mt-1 text-sm text-slate-500">
        {appointments.length} total bookings
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {['ALL', ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filter === s
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 shadow-sm hover:bg-slate-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading appointments...</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Date</th>
                <th className="table-cell">Serial</th>
                <th className="table-cell">Patient</th>
                <th className="table-cell">Doctor</th>
                <th className="table-cell">Time</th>
                <th className="table-cell">Reason</th>
                <th className="table-cell">Status</th>
                <th className="table-cell">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="table-cell">{formatDate(a.date)}</td>
                  <td className="table-cell font-medium">#{a.serialNo}</td>
                  <td className="table-cell">
                    <p className="font-medium text-slate-900">
                      {a.patient?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {a.patient?.phone ?? ''}
                    </p>
                  </td>
                  <td className="table-cell">
                    {a.doctor?.user.name}
                    <span className="block text-xs text-slate-500">
                      {a.doctor?.department}
                    </span>
                  </td>
                  <td className="table-cell">{a.timeSlot}</td>
                  <td className="table-cell">{a.reason ?? '-'}</td>
                  <td className="table-cell">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="table-cell">
                    <select
                      className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                      value={a.status}
                      onChange={(e) => changeStatus(a.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td className="table-cell text-slate-500" colSpan={8}>
                    No appointments found.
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
