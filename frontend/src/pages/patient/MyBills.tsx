// ============================================================
// pages/patient/MyBills.tsx - Bills of the logged-in patient
// with paid/due summary. (Online payment comes in a later
// phase; for now bills are paid at the hospital counter.)
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Bill } from '../../types';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTaka } from '../../utils/format';

export default function MyBills() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bills/mine')
      .then((res) => setBills(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalBilled = bills.reduce((sum, b) => sum + b.amount, 0);
  const totalPaid = bills.reduce((sum, b) => sum + (b.paidAmount ?? 0), 0);
  const totalDue = totalBilled - totalPaid;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Bills</h1>
      <p className="mt-1 text-sm text-slate-500">
        Your hospital bills and payment status
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Billed"
          value={formatTaka(totalBilled)}
          subtitle={`${bills.length} bills`}
          icon="▤"
        />
        <StatCard
          title="Paid"
          value={formatTaka(totalPaid)}
          subtitle="Already paid"
          icon="✓"
          accent="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          title="Due"
          value={formatTaka(totalDue)}
          subtitle={
            totalDue > 0 ? 'Please pay at the billing counter' : 'All clear'
          }
          icon="৳"
          accent="bg-red-100 text-red-700"
        />
      </div>

      {loading ? (
        <p className="mt-8 text-slate-500">Loading bills...</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Date</th>
                <th className="table-cell">Description</th>
                <th className="table-cell text-right">Amount</th>
                <th className="table-cell text-right">Due</th>
                <th className="table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bills.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="table-cell">{formatDate(b.createdAt)}</td>
                  <td className="table-cell font-medium text-slate-900">
                    {b.description}
                    {b.status === 'PARTIAL' && (
                      <span className="block text-xs font-normal text-slate-500">
                        Paid {formatTaka(b.paidAmount ?? 0)} of {formatTaka(b.amount)}
                      </span>
                    )}
                  </td>
                  <td className="table-cell text-right font-semibold">
                    {formatTaka(b.amount)}
                  </td>
                  <td className="table-cell text-right font-semibold text-red-600">
                    {formatTaka(b.amount - (b.paidAmount ?? 0))}
                  </td>
                  <td className="table-cell">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
              {bills.length === 0 && (
                <tr>
                  <td className="table-cell text-slate-500" colSpan={5}>
                    No bills yet.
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
