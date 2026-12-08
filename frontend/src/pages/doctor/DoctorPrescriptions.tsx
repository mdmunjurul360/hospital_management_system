// ============================================================
// pages/doctor/DoctorPrescriptions.tsx - Write new
// prescriptions and see the ones already written.
// The patient dropdown is filled from "my patients".
// ============================================================
import { useEffect, useState, type FormEvent } from 'react';
import api from '../../api/client';
import type { Patient, Prescription } from '../../types';
import { formatDate } from '../../utils/format';

export default function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    diagnosis: '',
    medicines: '',
    advice: '',
  });

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/prescriptions/mine'), api.get('/patients/mine')])
      .then(([rx, p]) => {
        setPrescriptions(rx.data);
        setPatients(p.data);
      })
      .catch(() => setError('Failed to load data.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.post('/prescriptions', {
        patientId: parseInt(form.patientId, 10),
        diagnosis: form.diagnosis,
        medicines: form.medicines,
        advice: form.advice || undefined,
      });
      setSuccess('Prescription saved successfully.');
      setForm({ patientId: '', diagnosis: '', medicines: '', advice: '' });
      load();
    } catch {
      setError('Failed to save prescription.');
    } finally {
      setSaving(false);
    }
  };

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Prescriptions</h1>
      <p className="mt-1 text-sm text-slate-500">
        Write prescriptions for your patients
      </p>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* ---------- Write prescription form ---------- */}
        <form onSubmit={handleSubmit} className="card h-fit p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            Write Prescription
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">Patient *</label>
              <select
                className="input"
                value={form.patientId}
                onChange={(e) => update('patientId', e.target.value)}
                required
              >
                <option value="">— Select patient —</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Diagnosis *</label>
              <input
                className="input"
                placeholder="e.g. Viral fever"
                value={form.diagnosis}
                onChange={(e) => update('diagnosis', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">
                Medicines * (one per line, with dose)
              </label>
              <textarea
                className="input min-h-[110px]"
                placeholder={'Tab. Napa 500mg - 1+1+1 (5 days)\nTab. Seclo 20mg - 1+0+0 (14 days)'}
                value={form.medicines}
                onChange={(e) => update('medicines', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Advice</label>
              <textarea
                className="input min-h-[70px]"
                placeholder="e.g. Drink plenty of water, take rest"
                value={form.advice}
                onChange={(e) => update('advice', e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Saving...' : 'Save Prescription'}
            </button>
          </div>
        </form>

        {/* ---------- My prescriptions list ---------- */}
        <div className="space-y-4 lg:col-span-3">
          <h2 className="text-lg font-bold text-slate-900">
            My Prescriptions ({prescriptions.length})
          </h2>
          {loading ? (
            <p className="text-slate-500">Loading...</p>
          ) : prescriptions.length === 0 ? (
            <p className="text-slate-500">No prescriptions written yet.</p>
          ) : (
            prescriptions.map((rx) => (
              <div key={rx.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900">
                      {rx.patient?.name}
                    </p>
                    <p className="text-sm text-slate-500">{rx.diagnosis}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDate(rx.createdAt)}
                  </span>
                </div>
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  {rx.medicines.split('\n').map((line, i) => (
                    <p key={i} className="text-sm text-slate-700">
                      • {line}
                    </p>
                  ))}
                </div>
                {rx.advice && (
                  <p className="mt-2 text-sm text-slate-600">
                    <span className="font-medium">Advice:</span> {rx.advice}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
