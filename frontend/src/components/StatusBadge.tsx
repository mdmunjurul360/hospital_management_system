// ============================================================
// components/StatusBadge.tsx - Colored pill label for statuses
// like ADMITTED (green), DISCHARGED (gray), PAID (green), etc.
// ============================================================
const COLORS: Record<string, string> = {
  ADMITTED: 'bg-emerald-100 text-emerald-700',
  DISCHARGED: 'bg-slate-200 text-slate-600',
  OUTPATIENT: 'bg-sky-100 text-sky-700',
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-emerald-100 text-emerald-700',
  COMPLETED: 'bg-brand-100 text-brand-700',
  CANCELLED: 'bg-red-100 text-red-700',
  PAID: 'bg-emerald-100 text-emerald-700',
  UNPAID: 'bg-red-100 text-red-700',
  Occupied: 'bg-red-100 text-red-700',
  Available: 'bg-emerald-100 text-emerald-700',
  Active: 'bg-emerald-100 text-emerald-700',
  Inactive: 'bg-slate-200 text-slate-600',
  FREE: 'bg-emerald-100 text-emerald-700',
  OCCUPIED: 'bg-red-100 text-red-700',
  CLEANING: 'bg-amber-100 text-amber-700',
  PARTIAL: 'bg-amber-100 text-amber-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700',
  ORDERED: 'bg-sky-100 text-sky-700',
  SAMPLE_COLLECTED: 'bg-violet-100 text-violet-700',
  INFO: 'bg-slate-200 text-slate-600',
};

export default function StatusBadge({ status }: { status: string }) {
  const color = COLORS[status] ?? 'bg-slate-100 text-slate-700';
  return <span className={`badge ${color}`}>{status}</span>;
}
