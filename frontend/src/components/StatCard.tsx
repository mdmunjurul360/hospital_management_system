// ============================================================
// components/StatCard.tsx - A small statistic card used on
// dashboards (e.g. "ICU Occupied: 3 / 8").
// ============================================================
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  accent?: string; // tailwind bg class for the icon circle
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon = '▦',
  accent = 'bg-brand-100 text-brand-700',
}: StatCardProps) {
  return (
    <div className="card flex items-start gap-4 p-5">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${accent}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-0.5 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}
