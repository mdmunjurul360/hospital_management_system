// ============================================================
// components/BedsManager.tsx - Bed/ward overview grid grouped
// by type (ICU, Emergency, General, Cabin, OT). Admin can add
// or delete beds; occupancy changes automatically when patients
// are admitted/discharged.
// ============================================================
import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/client';
import type { Bed } from '../types';
import Modal from './Modal';
import StatusBadge from './StatusBadge';

const BED_TYPES = ['GENERAL', 'ICU', 'EMERGENCY', 'CABIN', 'OT'];

const TYPE_COLORS: Record<string, string> = {
  ICU: 'border-red-200 bg-red-50',
  EMERGENCY: 'border-orange-200 bg-orange-50',
  OT: 'border-violet-200 bg-violet-50',
  CABIN: 'border-sky-200 bg-sky-50',
  GENERAL: 'border-brand-200 bg-brand-50',
};

export default function BedsManager({ canEdit }: { canEdit: boolean }) {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ label: '', type: 'GENERAL', ward: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/beds')
      .then((res) => setBeds(res.data))
      .catch(() => setError('Failed to load beds.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/beds', form);
      setShowModal(false);
      setForm({ label: '', type: 'GENERAL', ward: '' });
      load();
    } catch {
      setError('Failed to add bed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bed: Bed) => {
    if (bed.isOccupied) {
      setError('Cannot delete an occupied bed. Discharge the patient first.');
      return;
    }
    if (!window.confirm(`Delete bed ${bed.label}?`)) return;
    try {
      await api.delete(`/beds/${bed.id}`);
      load();
    } catch {
      setError('Failed to delete bed.');
    }
  };

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const occupiedCount = beds.filter((b) => b.isOccupied).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Beds & Wards</h1>
          <p className="mt-1 text-sm text-slate-500">
            {occupiedCount} of {beds.length} beds occupied
          </p>
        </div>
        {canEdit && (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Add Bed
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading beds...</p>
      ) : (
        BED_TYPES.map((type) => {
          const typeBeds = beds.filter((b) => b.type === type);
          if (typeBeds.length === 0) return null;
          const occupied = typeBeds.filter((b) => b.isOccupied).length;
          return (
            <section key={type} className="mt-8">
              <h2 className="text-lg font-bold text-slate-900">
                {type}{' '}
                <span className="text-sm font-medium text-slate-500">
                  ({occupied}/{typeBeds.length} occupied)
                </span>
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {typeBeds.map((bed) => (
                  <div
                    key={bed.id}
                    className={`rounded-xl border p-4 ${TYPE_COLORS[bed.type] ?? 'border-slate-200 bg-white'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{bed.label}</p>
                        <p className="text-xs text-slate-500">{bed.ward}</p>
                      </div>
                      <StatusBadge
                        status={bed.isOccupied ? 'Occupied' : 'Available'}
                      />
                    </div>
                    {bed.patient && (
                      <p className="mt-2 text-sm text-slate-700">
                        {bed.patient.name}
                        {bed.patient.disease && (
                          <span className="block text-xs text-slate-500">
                            {bed.patient.disease}
                          </span>
                        )}
                      </p>
                    )}
                    {canEdit && !bed.isOccupied && (
                      <button
                        onClick={() => handleDelete(bed)}
                        className="mt-3 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete bed
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })
      )}

      {showModal && (
        <Modal title="Add Bed" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Bed label * (e.g. G-21, ICU-09)</label>
              <input
                className="input"
                value={form.label}
                onChange={(e) => update('label', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Type *</label>
              <select
                className="input"
                value={form.type}
                onChange={(e) => update('type', e.target.value)}
              >
                {BED_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Ward * (e.g. General Ward A)</label>
              <input
                className="input"
                value={form.ward}
                onChange={(e) => update('ward', e.target.value)}
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Saving...' : 'Add Bed'}
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
