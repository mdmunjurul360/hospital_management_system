// ============================================================
// pages/owner/OwnerDashboard.tsx - The owner's hospital
// overview: admissions, discharges, ICU/emergency/OT occupancy,
// doctor count, medicine & oxygen stock, sales summary,
// patients by department, and recent admissions.
// All numbers come from GET /dashboard/owner.
// ============================================================
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { OwnerStats } from '../../types';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTaka } from '../../utils/format';

export default function OwnerDashboard() {
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/owner')
      .then((res) => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data.'));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <p className="text-slate-500">Loading hospital overview...</p>;

  const maxDeptCount = Math.max(
    1,
    ...stats.patientsByDepartment.map((d) => d.count),
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Hospital Overview</h1>
      <p className="mt-1 text-sm text-slate-500">
        Live summary of Aru Care Hospital
      </p>

      {/* ---------- Key numbers ---------- */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Patients Admitted"
          value={stats.admitted}
          subtitle={`${stats.totalPatients} total patients registered`}
          icon="⬢"
        />
        <StatCard
          title="Patients Discharged"
          value={stats.discharged}
          subtitle="Successfully treated & released"
          icon="✓"
          accent="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          title="Doctors"
          value={`${stats.activeDoctors} / ${stats.totalDoctors}`}
          subtitle="Active / total doctors"
          icon="✚"
          accent="bg-sky-100 text-sky-700"
        />
        <StatCard
          title="Total Sales"
          value={formatTaka(stats.totalSales)}
          subtitle={`${formatTaka(stats.collectedSales)} collected · ${formatTaka(stats.outstandingSales)} due`}
          icon="৳"
          accent="bg-amber-100 text-amber-700"
        />
      </div>

      {/* ---------- Pending work (only when backend provides it) ---------- */}
      {(stats.pendingPharmacyOrders !== undefined ||
        stats.pendingLabOrders !== undefined ||
        stats.pendingAmbulance !== undefined ||
        stats.oxygenInUse !== undefined) && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.pendingPharmacyOrders !== undefined && (
            <StatCard title="Pending Pharmacy Orders" value={stats.pendingPharmacyOrders} subtitle="Waiting for confirmation" icon="✙" accent="bg-violet-100 text-violet-700" />
          )}
          {stats.pendingLabOrders !== undefined && (
            <StatCard title="Pending Lab Reports" value={stats.pendingLabOrders} subtitle="Tests not yet completed" icon="⚗" accent="bg-sky-100 text-sky-700" />
          )}
          {stats.pendingAmbulance !== undefined && (
            <StatCard title="Ambulance Requests" value={stats.pendingAmbulance} subtitle="Pending bookings" icon="➕" accent="bg-red-100 text-red-700" />
          )}
          {stats.oxygenInUse !== undefined && (
            <StatCard title="Oxygen In Use" value={stats.oxygenInUse} subtitle="Cylinders currently in use" icon="◎" accent="bg-emerald-100 text-emerald-700" />
          )}
        </div>
      )}

      {/* ---------- Critical units ---------- */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="ICU Occupancy"
          value={`${stats.icu.occupied} / ${stats.icu.total}`}
          subtitle="Intensive Care Unit beds in use"
          icon="♥"
          accent="bg-red-100 text-red-700"
        />
        <StatCard
          title="Emergency"
          value={`${stats.emergency.occupied} / ${stats.emergency.total}`}
          subtitle="Emergency beds in use"
          icon="⚠"
          accent="bg-orange-100 text-orange-700"
        />
        <StatCard
          title="Operation Theatre"
          value={`${stats.ot.occupied} / ${stats.ot.total}`}
          subtitle="OT tables in use"
          icon="✂"
          accent="bg-violet-100 text-violet-700"
        />
      </div>

      {/* ---------- Stock + departments ---------- */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Medicine & oxygen stock */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Medicine & Oxygen Stock
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-brand-50 p-4">
              <p className="text-sm text-slate-500">Medicine units in stock</p>
              <p className="text-2xl font-bold text-brand-800">
                {stats.totalMedicineUnits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg bg-sky-50 p-4">
              <p className="text-sm text-slate-500">Oxygen cylinders</p>
              <p className="text-2xl font-bold text-sky-800">
                {stats.totalOxygenCylinders}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-1 text-sm text-slate-600">
            {stats.oxygen.map((o) => (
              <p key={o.id} className="flex justify-between">
                <span>{o.cylinderType}</span>
                <span className="font-semibold">{o.quantity}</span>
              </p>
            ))}
          </div>

          {stats.lowStockMedicines.length > 0 && (
            <div className="mt-4 rounded-lg bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-700">
                Low stock alert ({stats.lowStockMedicines.length} items)
              </p>
              <ul className="mt-1 space-y-1 text-sm text-red-600">
                {stats.lowStockMedicines.map((m) => (
                  <li key={m.name} className="flex justify-between">
                    <span>{m.name}</span>
                    <span className="font-semibold">
                      {m.stockQty} {m.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Patients by department (simple bar chart) */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Patients by Department
          </h2>
          <div className="mt-4 space-y-3">
            {stats.patientsByDepartment.map((d) => (
              <div key={d.department}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {d.department}
                  </span>
                  <span className="text-slate-500">{d.count} patients</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-brand-500"
                    style={{ width: `${(d.count / maxDeptCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Bed summary */}
          <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">
            Bed summary
          </h3>
          <div className="mt-2 space-y-1 text-sm text-slate-600">
            {Object.entries(stats.bedSummary).map(([type, s]) => (
              <p key={type} className="flex justify-between">
                <span>{type}</span>
                <span className="font-semibold">
                  {s.occupied} / {s.total} occupied
                </span>
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Recent admissions ---------- */}
      <div className="card mt-6 overflow-x-auto">
        <h2 className="px-6 pt-5 text-lg font-bold text-slate-900">
          Recent Admissions
        </h2>
        <table className="mt-3 w-full min-w-[640px]">
          <thead>
            <tr className="table-head">
              <th className="table-cell">Patient</th>
              <th className="table-cell">Disease</th>
              <th className="table-cell">Department</th>
              <th className="table-cell">Bed</th>
              <th className="table-cell">Admitted</th>
              <th className="table-cell">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {stats.recentAdmissions.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium text-slate-900">
                  {p.name}
                </td>
                <td className="table-cell">{p.disease ?? '-'}</td>
                <td className="table-cell">{p.department ?? '-'}</td>
                <td className="table-cell">{p.bed?.label ?? '-'}</td>
                <td className="table-cell">{formatDate(p.admittedAt)}</td>
                <td className="table-cell">
                  <StatusBadge status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
