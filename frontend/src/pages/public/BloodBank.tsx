// pages/public/BloodBank.tsx - Public blood stock availability.
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { BloodStock } from '../../types';

export default function BloodBank() {
  const [stock, setStock] = useState<BloodStock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bloodbank')
      .then((res) => setStock(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Blood Bank</h1>
      <p className="mt-1 text-slate-600">Current blood stock by group. Call our hotline to confirm availability before coming.</p>

      {loading ? <p className="mt-10 text-slate-500">Loading blood stock...</p> : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stock.map((s) => {
            const low = s.units < 5;
            return (
              <div key={s.id} className={`card p-6 text-center ${low ? '!border-red-300 bg-red-50' : ''}`}>
                <p className={`text-3xl font-extrabold ${low ? 'text-red-700' : 'text-brand-700'}`}>{s.bloodGroup}</p>
                <p className="mt-2 text-sm text-slate-600">
                  <span className="text-2xl font-bold text-slate-900">{s.units}</span> units available
                </p>
                {low && <span className="badge mt-2 bg-red-100 text-red-700">Low stock</span>}
              </div>
            );
          })}
          {stock.length === 0 && <p className="text-slate-500">Blood stock information unavailable right now.</p>}
        </div>
      )}

      <div className="card mt-8 p-6 text-center">
        <p className="font-semibold text-slate-900">Need blood urgently?</p>
        <p className="mt-1 text-sm text-slate-600">Call our hotline <span className="font-bold">09612-000000</span> (24/7) to confirm availability. Donors are always welcome at the blood bank desk.</p>
      </div>
    </div>
  );
}
