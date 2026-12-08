// ============================================================
// pages/doctor/DoctorPatients.tsx - All patients assigned to
// the logged-in doctor, with their current status and bed.
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Patient } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

export default function DoctorPatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    api
      .get('/patients/mine')
      .then((res) => setPatients(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    filter === 'ALL' ? patients : patients.filter((p) => p.status === filter);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Patients</h1>
      <p className="mt-1 text-sm text-slate-500">
        {patients.length} patients assigned to you
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {['ALL', 'ADMITTED', 'DISCHARGED', 'OUTPATIENT'].map((s) => (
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

      {loading ? (
        <p className="mt-8 text-slate-500">Loading patients...</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Patient</th>
                <th className="table-cell">Disease</th>
                <th className="table-cell">Bed</th>
                <th className="table-cell">Admitted</th>
                <th className="table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="table-cell">
                    <p className="font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.age} yrs · {p.gender} · {p.bloodGroup ?? '-'} ·{' '}
                      {p.phone ?? '-'}
                    </p>
                  </td>
                  <td className="table-cell">{p.disease ?? '-'}</td>
                  <td className="table-cell">{p.bed?.label ?? '-'}</td>
                  <td className="table-cell">{formatDate(p.admittedAt)}</td>
                  <td className="table-cell">
                    <StatusBadge status={p.status} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td className="table-cell text-slate-500" colSpan={5}>
                    No patients found.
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
