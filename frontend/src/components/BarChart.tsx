// components/BarChart.tsx - Simple CSS bar chart (horizontal or vertical).
interface BarChartProps {
  data: { label: string; value: number }[];
  colorClass?: string;
  formatValue?: (v: number) => string;
  vertical?: boolean;
}

export default function BarChart({
  data,
  colorClass = 'bg-brand-500',
  formatValue,
  vertical = false,
}: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const fmt = formatValue ?? ((v: number) => String(v));

  if (data.length === 0) {
    return <p className="text-sm text-slate-500">No data available.</p>;
  }

  if (vertical) {
    return (
      <div className="flex h-48 items-end gap-1 overflow-x-auto pt-2">
        {data.map((d) => (
          <div key={d.label} className="flex min-w-[28px] flex-1 flex-col items-center">
            <span className="mb-1 text-[10px] font-semibold text-slate-600">{fmt(d.value)}</span>
            <div
              className={`w-full rounded-t ${colorClass}`}
              style={{ height: `${Math.max(4, (d.value / max) * 130)}px` }}
            />
            <span className="mt-1 w-full truncate text-center text-[9px] text-slate-400">{d.label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-700">{d.label}</span>
            <span className="text-slate-500">{fmt(d.value)}</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100">
            <div
              className={`h-2.5 rounded-full ${colorClass}`}
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
