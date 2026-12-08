// ============================================================
// pages/patient/MyPrescriptions.tsx - Prescriptions given to
// the logged-in patient by doctors.
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Prescription } from '../../types';
import { formatDate } from '../../utils/format';

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/prescriptions/mine')
      .then((res) => setPrescriptions(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Prescriptions</h1>
      <p className="mt-1 text-sm text-slate-500">
        {prescriptions.length} prescriptions from your doctors
      </p>

      {loading ? (
        <p className="mt-8 text-slate-500">Loading prescriptions...</p>
      ) : prescriptions.length === 0 ? (
        <p className="mt-8 text-slate-500">
          No prescriptions yet. They will appear here after a doctor visit.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {prescriptions.map((rx) => (
            <div key={rx.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-bold text-slate-900">
                    {rx.diagnosis}
                  </p>
                  <p className="text-sm text-slate-500">
                    {rx.doctor?.user.name} · {rx.doctor?.specialization}
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {formatDate(rx.createdAt)}
                </span>
              </div>
              <div className="mt-4 rounded-lg bg-brand-50 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-700">
                  Medicines
                </p>
                {rx.medicines.split('\n').map((line, i) => (
                  <p key={i} className="text-sm text-slate-700">
                    • {line}
                  </p>
                ))}
              </div>
              {rx.advice && (
                <p className="mt-3 text-sm text-slate-600">
                  <span className="font-medium">Doctor's advice:</span>{' '}
                  {rx.advice}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
