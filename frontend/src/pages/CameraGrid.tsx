// pages/CameraGrid.tsx - Demo camera feed grid (placeholder, no real cameras).
import { useEffect, useState } from 'react';
import api from '../api/client';
import type { CameraFeed } from '../types';
import StatusBadge from '../components/StatusBadge';

export default function CameraGrid() {
  const [cameras, setCameras] = useState<CameraFeed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/monitoring/cameras')
      .then((res) => setCameras(res.data))
      .catch(() => setError('Failed to load camera feeds.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Camera Monitoring</h1>
      <p className="mt-1 text-sm text-slate-500">Ward and cabin camera overview</p>

      <div className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <span className="font-bold">Demo placeholder:</span> these tiles show bed status only — there is
        no real camera connected in this demo. In a real deployment, feeds would be restricted to the
        treating doctor, admin and owner, and doctors would only see their own patients (privacy by design).
      </div>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading cameras...</p> : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cameras.map((c) => (
            <div key={c.id} className="overflow-hidden rounded-xl bg-slate-900 text-white shadow-sm">
              <div className="flex items-center justify-between px-4 pt-4">
                <p className="font-bold">{c.label}</p>
                <StatusBadge status={c.bedStatus} />
              </div>
              <div className="flex h-28 items-center justify-center">
                <span className="rounded bg-amber-500 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-900">
                  Demo feed — no real camera
                </span>
              </div>
              <div className="px-4 pb-4 text-xs text-slate-300">
                <p>{c.ward} · {c.bedType}</p>
                <p className="mt-1 font-medium text-white">{c.patientName ?? 'Empty'}</p>
                <p className="mt-1 text-slate-400">Feed: {c.feedStatus}</p>
              </div>
            </div>
          ))}
          {cameras.length === 0 && <p className="text-slate-500">No camera feeds available.</p>}
        </div>
      )}
    </div>
  );
}
