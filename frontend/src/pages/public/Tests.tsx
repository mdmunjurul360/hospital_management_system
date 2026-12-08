// ============================================================
// pages/public/Tests.tsx - Public list of diagnostic tests
// with sample type and price.
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { LabTest } from '../../types';
import { formatTaka } from '../../utils/format';

export default function Tests() {
  const [tests, setTests] = useState<LabTest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/tests')
      .then((res) => setTests(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Diagnostic Tests</h1>
      <p className="mt-1 text-slate-600">
        In-house lab with same-day reports for most tests
      </p>

      {loading ? (
        <p className="mt-10 text-slate-500">Loading tests...</p>
      ) : (
        <div className="card mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Test Name</th>
                <th className="table-cell">Description</th>
                <th className="table-cell">Sample</th>
                <th className="table-cell text-right">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tests.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="table-cell font-medium text-slate-900">
                    {t.name}
                  </td>
                  <td className="table-cell">{t.description}</td>
                  <td className="table-cell">{t.sampleType}</td>
                  <td className="table-cell text-right font-semibold text-brand-700">
                    {formatTaka(t.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
