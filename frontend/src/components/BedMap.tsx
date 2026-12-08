// components/BedMap.tsx - Visual bed map grouped by type with admin actions.
import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/client';
import type { Bed, Patient } from '../types';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { formatTaka } from '../utils/format';

const BED_TYPES = ['ICU', 'EMERGENCY', 'OT', 'CABIN', 'GENERAL'];

const STATUS_STYLES: Record<string, string> = {
  FREE: 'border-emerald-200 bg-emerald-50',
  OCCUPIED: 'border-red-200 bg-red-50',
  CLEANING: 'border-amber-200 bg-amber-50',
};

function bedStatus(bed: Bed): string {
  if (bed.status) return bed.status;
  return bed.isOccupied ? 'OCCUPIED' : 'FREE';
}

export default function BedMap({ canEdit }: { canEdit: boolean }) {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [admitBed, setAdmitBed] = useState<Bed | null>(null);
  const [transferBed, setTransferBed] = useState<Bed | null>(null);
  const [admitPatientId, setAdmitPatientId] = useState('');
  const [toBedId, setToBedId] = useState('');
  const [form, setForm] = useState({ label: '', type: 'GENERAL', ward: '', dailyCharge: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    const reqs: Promise<any>[] = [api.get('/beds')];
    if (canEdit) reqs.push(api.get('/patients'));
    Promise.all(reqs)
      .then(([b, p]) => {
        setBeds(b.data);
        if (p) setPatients(p.data);
      })
      .catch(() => setError('Failed to load beds.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/beds', {
        label: form.label,
        type: form.type,
        ward: form.ward,
        dailyCharge: parseFloat(form.dailyCharge) || 0,
      });
      setShowAdd(false);
      setForm({ label: '', type: 'GENERAL', ward: '', dailyCharge: '' });
      load();
    } catch {
      setError('Failed to add bed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bed: Bed) => {
    if (!window.confirm(`Delete bed ${bed.label}?`)) return;
    try {
      await api.delete(`/beds/${bed.id}`);
      load();
    } catch {
      setError('Failed to delete bed.');
    }
  };

  const handleStatus = async (bed: Bed, status: string) => {
    try {
      await api.patch(`/beds/${bed.id}/status`, { status });
      load();
    } catch {
      setError('Failed to update bed status.');
    }
  };

  const handleAdmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!admitBed || !admitPatientId) return;
    setSaving(true);
    try {
      await api.patch(`/patients/${admitPatientId}`, {
        status: 'ADMITTED',
        bedId: admitBed.id,
      });
      setAdmitBed(null);
      setAdmitPatientId('');
      load();
    } catch {
      setError('Failed to admit patient.');
    } finally {
      setSaving(false);
    }
  };

  const handleTransfer = async (e: FormEvent) => {
    e.preventDefault();
    if (!transferBed?.patient || !toBedId) return;
    setSaving(true);
    try {
      await api.post('/beds/transfer', {
        patientId: transferBed.patient.id,
        toBedId: parseInt(toBedId, 10),
      });
      setTransferBed(null);
      setToBedId('');
      load();
    } catch {
      setError('Failed to transfer patient.');
    } finally {
      setSaving(false);
    }
  };

  const handleDischarge = async (bed: Bed) => {
    if (!bed.patient) return;
    if (!window.confirm(`Discharge ${bed.patient.name}?`)) return;
    try {
      await api.patch(`/patients/${bed.patient.id}`, { status: 'DISCHARGED' });
      load();
    } catch {
      setError('Failed to discharge patient.');
    }
  };

  const occupiedCount = beds.filter((b) => bedStatus(b) === 'OCCUPIED').length;
  const freeBeds = beds.filter((b) => bedStatus(b) === 'FREE');
  const nonAdmitted = patients.filter((p) => p.status !== 'ADMITTED');

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bed Map</h1>
          <p className="mt-1 text-sm text-slate-500">
            {occupiedCount} of {beds.length} beds occupied · {freeBeds.length} free
          </p>
        </div>
        {canEdit && (
          <button onClick={() => setShowAdd(true)} className="btn-primary">
            + Add Bed
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-400" /> Free</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-red-400" /> Occupied</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-amber-400" /> Cleaning</span>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading beds...</p>
      ) : (
        BED_TYPES.map((type) => {
          const typeBeds = beds.filter((b) => b.type === type);
          if (typeBeds.length === 0) return null;
          const occupied = typeBeds.filter((b) => bedStatus(b) === 'OCCUPIED').length;
          return (
            <section key={type} className="mt-8">
              <h2 className="text-lg font-bold text-slate-900">
                {type}{' '}
                <span className="text-sm font-medium text-slate-500">
                  ({occupied}/{typeBeds.length} occupied)
                </span>
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {typeBeds.map((bed) => {
                  const st = bedStatus(bed);
                  return (
                    <div
                      key={bed.id}
                      className={`rounded-xl border p-4 ${STATUS_STYLES[st] ?? 'border-slate-200 bg-white'}`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{bed.label}</p>
                          <p className="text-xs text-slate-500">{bed.ward}</p>
                        </div>
                        <StatusBadge status={st} />
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        {formatTaka(bed.dailyCharge ?? 0)} / day
                      </p>
                      {bed.patient && (
                        <p className="mt-1 text-sm text-slate-700">
                          {bed.patient.name}
                          {bed.patient.disease && (
                            <span className="block text-xs text-slate-500">{bed.patient.disease}</span>
                          )}
                        </p>
                      )}
                      {canEdit && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {st === 'FREE' && (
                            <>
                              <button onClick={() => setAdmitBed(bed)} className="btn-primary !px-3 !py-1.5 text-xs">Admit Patient</button>
                              <button onClick={() => handleStatus(bed, 'CLEANING')} className="btn-secondary !px-3 !py-1.5 text-xs">Mark Cleaning</button>
                            </>
                          )}
                          {st === 'CLEANING' && (
                            <button onClick={() => handleStatus(bed, 'FREE')} className="btn-primary !px-3 !py-1.5 text-xs">Mark Free</button>
                          )}
                          {st === 'OCCUPIED' && (
                            <>
                              <button onClick={() => setTransferBed(bed)} className="btn-secondary !px-3 !py-1.5 text-xs">Transfer</button>
                              <button onClick={() => handleDischarge(bed)} className="btn-danger">Discharge</button>
                            </>
                          )}
                          {st !== 'OCCUPIED' && (
                            <button onClick={() => handleDelete(bed)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      )}

      {showAdd && (
        <Modal title="Add Bed" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Bed label * (e.g. G-21, ICU-09)</label>
              <input className="input" value={form.label} onChange={(e) => update('label', e.target.value)} required />
            </div>
            <div>
              <label className="label">Type *</label>
              <select className="input" value={form.type} onChange={(e) => update('type', e.target.value)}>
                {BED_TYPES.map((t) => (<option key={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <label className="label">Ward * (e.g. General Ward A)</label>
              <input className="input" value={form.ward} onChange={(e) => update('ward', e.target.value)} required />
            </div>
            <div>
              <label className="label">Daily charge (৳)</label>
              <input type="number" min={0} className="input" value={form.dailyCharge} onChange={(e) => update('dailyCharge', e.target.value)} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Add Bed'}</button>
              <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {admitBed && (
        <Modal title={`Admit Patient to ${admitBed.label}`} onClose={() => setAdmitBed(null)}>
          <form onSubmit={handleAdmit} className="space-y-4">
            <div>
              <label className="label">Select patient *</label>
              <select className="input" value={admitPatientId} onChange={(e) => setAdmitPatientId(e.target.value)} required>
                <option value="">— Select patient —</option>
                {nonAdmitted.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.status}{p.disease ? ` · ${p.disease}` : ''})</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Admitting...' : 'Admit'}</button>
              <button type="button" onClick={() => setAdmitBed(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {transferBed && (
        <Modal title={`Transfer ${transferBed.patient?.name ?? ''} from ${transferBed.label}`} onClose={() => setTransferBed(null)}>
          <form onSubmit={handleTransfer} className="space-y-4">
            <div>
              <label className="label">Transfer to bed *</label>
              <select className="input" value={toBedId} onChange={(e) => setToBedId(e.target.value)} required>
                <option value="">— Select free bed —</option>
                {freeBeds.map((b) => (
                  <option key={b.id} value={b.id}>{b.label} ({b.type} · {b.ward})</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Transferring...' : 'Transfer'}</button>
              <button type="button" onClick={() => setTransferBed(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
