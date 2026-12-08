// pages/admin/BloodBankAdmin.tsx - Blood stock with inline edit.
import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { BloodStock } from '../../types';

export default function BloodBankAdmin({ canEdit = true }: { canEdit?: boolean }) {
  const [stock, setStock] = useState<BloodStock[]>([]);
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/bloodbank')
      .then((res) => {
        setStock(res.data);
        const d: Record<number, string> = {};
        res.data.forEach((s: BloodStock) => { d[s.id] = String(s.units); });
        setDraft(d);
      })
      .catch(() => setError('Failed to load blood stock.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSave = async (s: BloodStock) => {
    try {
      await api.patch(`/bloodbank/${s.id}`, { units: parseInt(draft[s.id] ?? '0', 10) || 0 });
      setSuccess(`${s.bloodGroup} stock updated.`);
      load();
    } catch { setError('Failed to update stock.'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Blood Bank</h1>
      <p className="mt-1 text-sm text-slate-500">Blood units available by group</p>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading blood stock...</p> : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stock.map((s) => {
            const low = s.units < 5;
            return (
              <div key={s.id} className={`card p-5 ${low ? '!border-red-300 bg-red-50' : ''}`}>
                <p className={`text-2xl font-extrabold ${low ? 'text-red-700' : 'text-brand-700'}`}>{s.bloodGroup}</p>
                <p className="mt-1 text-sm text-slate-600">{s.units} units {low && <span className="badge ml-1 bg-red-100 text-red-700">Low</span>}</p>
                {canEdit && (
                  <div className="mt-3 flex gap-2">
                    <input
                      type="number" min={0} className="input !py-1.5"
                      value={draft[s.id] ?? String(s.units)}
                      onChange={(e) => setDraft((p) => ({ ...p, [s.id]: e.target.value }))}
                    />
                    <button onClick={() => handleSave(s)} className="btn-primary !px-3 !py-1.5 text-xs">Save</button>
                  </div>
                )}
              </div>
            );
          })}
          {stock.length === 0 && <p className="text-slate-500">No blood stock data.</p>}
        </div>
      )}
    </div>
  );
}
