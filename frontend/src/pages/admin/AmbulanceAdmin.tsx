// pages/admin/AmbulanceAdmin.tsx - Ambulance bookings management.
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { AmbulanceBooking } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

export default function AmbulanceAdmin({ canEdit = true }: { canEdit?: boolean }) {
  const [bookings, setBookings] = useState<AmbulanceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/ambulance')
      .then((res) => setBookings(res.data))
      .catch(() => setError('Failed to load ambulance bookings.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleStatus = async (b: AmbulanceBooking, status: string) => {
    try { await api.patch(`/ambulance/${b.id}/status`, { status }); load(); }
    catch { setError('Failed to update booking status.'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Ambulance Bookings</h1>
      <p className="mt-1 text-sm text-slate-500">{bookings.length} requests</p>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading bookings...</p> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead><tr className="table-head">
              <th className="table-cell">Patient</th><th className="table-cell">Pickup → Destination</th>
              <th className="table-cell">Date / Time</th><th className="table-cell">Status</th>
              {canEdit && <th className="table-cell text-right">Actions</th>}
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="table-cell">
                    <p className="font-medium text-slate-900">{b.patientName}</p>
                    <p className="text-xs text-slate-500">{b.phone}</p>
                  </td>
                  <td className="table-cell">
                    <p>{b.pickupAddress}</p>
                    <p className="text-xs text-slate-500">→ {b.destination ?? 'Aru Care Hospital'}{b.note ? ` · ${b.note}` : ''}</p>
                  </td>
                  <td className="table-cell">{formatDate(b.date)} · {b.time}</td>
                  <td className="table-cell"><StatusBadge status={b.status} /></td>
                  {canEdit && (
                    <td className="table-cell text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        {b.status === 'PENDING' && (
                          <button onClick={() => handleStatus(b, 'CONFIRMED')} className="btn-primary !px-3 !py-1.5 text-xs">Confirm</button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button onClick={() => handleStatus(b, 'COMPLETED')} className="btn-primary !px-3 !py-1.5 text-xs">Complete</button>
                        )}
                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                          <button onClick={() => handleStatus(b, 'CANCELLED')} className="btn-danger">Cancel</button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {bookings.length === 0 && <tr><td className="table-cell text-slate-500" colSpan={5}>No bookings yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
