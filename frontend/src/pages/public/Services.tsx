// ============================================================
// pages/public/Services.tsx - Public list of hospital services.
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Service } from '../../types';
import { formatTaka } from '../../utils/format';

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/services')
      .then((res) => setServices(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Our Services</h1>
      <p className="mt-1 text-slate-600">
        Everything you need for complete treatment under one roof
      </p>

      {loading ? (
        <p className="mt-10 text-slate-500">Loading services...</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div key={s.id} className="card p-6">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-lg font-bold text-brand-700">
                +
              </div>
              <h3 className="text-lg font-bold text-slate-900">{s.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {s.description}
              </p>
              {s.price > 0 && (
                <p className="mt-4 text-sm font-semibold text-brand-700">
                  From {formatTaka(s.price)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
