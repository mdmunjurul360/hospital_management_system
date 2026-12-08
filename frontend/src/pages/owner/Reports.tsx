// pages/owner/Reports.tsx - Owner analytics charts.
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { OwnerStats, ReportData } from '../../types';
import BarChart from '../../components/BarChart';
import StatCard from '../../components/StatCard';
import { formatDate, formatTaka } from '../../utils/format';

export default function Reports() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/reports'),
      api.get('/dashboard/owner').catch(() => ({ data: null })),
    ])
      .then(([r, s]) => { setReport(r.data); setStats(s.data); })
      .catch(() => setError('Failed to load reports.'));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!report) return <p className="text-slate-500">Loading reports...</p>;

  const dayLabel = (d: string) => formatDate(d).replace(/ \d{4}$/, '');

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
      <p className="mt-1 text-sm text-slate-500">Admissions, revenue and occupancy trends</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Today's Admissions" value={stats?.todayAdmissions ?? 0} icon="⬢" />
        <StatCard title="Today's Discharges" value={stats?.todayDischarges ?? 0} icon="✓" accent="bg-emerald-100 text-emerald-700" />
        <StatCard title="Today's Revenue" value={formatTaka(stats?.todayRevenue ?? 0)} icon="৳" accent="bg-amber-100 text-amber-700" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Admissions by Day</h2>
          <div className="mt-4">
            <BarChart vertical colorClass="bg-brand-500" data={report.admissionsByDay.map((d) => ({ label: dayLabel(d.date), value: d.count }))} />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Discharges by Day</h2>
          <div className="mt-4">
            <BarChart vertical colorClass="bg-emerald-500" data={report.dischargesByDay.map((d) => ({ label: dayLabel(d.date), value: d.count }))} />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Revenue by Day</h2>
          <div className="mt-4">
            <BarChart vertical colorClass="bg-amber-500" formatValue={(v) => formatTaka(v)} data={report.revenueByDay.map((d) => ({ label: dayLabel(d.date), value: d.amount }))} />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Occupancy by Type</h2>
          <div className="mt-4 space-y-3">
            {report.occupancyByType.map((o) => {
              const pct = o.total > 0 ? Math.round((o.occupied / o.total) * 100) : 0;
              return (
                <div key={o.type}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{o.type}</span>
                    <span className="text-slate-500">{o.occupied}/{o.total} · {pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100">
                    <div className="h-2.5 rounded-full bg-red-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {report.occupancyByType.length === 0 && <p className="text-sm text-slate-500">No data available.</p>}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Patients by Department</h2>
          <div className="mt-4">
            <BarChart colorClass="bg-brand-500" data={report.patientsByDepartment.map((d) => ({ label: d.department, value: d.count }))} />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Top Diseases</h2>
          <div className="mt-4">
            <BarChart colorClass="bg-violet-500" data={report.patientsByDisease.map((d) => ({ label: d.disease, value: d.count }))} />
          </div>
        </div>
      </div>
    </div>
  );
}
