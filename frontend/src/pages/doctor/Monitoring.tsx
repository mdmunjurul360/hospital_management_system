// pages/doctor/Monitoring.tsx - Doctor's admitted patients with latest vitals.
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Patient, Vital } from '../../types';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/format';

interface MonitorPatient extends Patient {
  latestVital?: Vital | null;
}

export default function Monitoring() {
  const [patients, setPatients] = useState<MonitorPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vitalPatient, setVitalPatient] = useState<MonitorPatient | null>(null);
  const [form, setForm] = useState({ heartRate: '', spo2: '', temperature: '', bloodPressure: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/monitoring/my-patients')
      .then((res) => setPatients(res.data))
      .catch(() => setError('Failed to load monitoring data.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!vitalPatient) return;
    setSaving(true);
    try {
      await api.post('/monitoring/vitals', {
        patientId: vitalPatient.id,
        heartRate: parseInt(form.heartRate, 10) || 0,
        spo2: parseInt(form.spo2, 10) || 0,
        temperature: parseFloat(form.temperature) || 0,
        bloodPressure: form.bloodPressure,
      });
      setVitalPatient(null);
      setForm({ heartRate: '', spo2: '', temperature: '', bloodPressure: '' });
      load();
    } catch { setError('Failed to save vitals.'); }
    finally { setSaving(false); }
  };

  const update = (f: string, v: string) => setForm((p) => ({ ...p, [f]: v }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patient Monitoring</h1>
          <p className="mt-1 text-sm text-slate-500">Live status of your admitted patients</p>
        </div>
        <Link to="/doctor/cameras" className="btn-secondary">View Cameras</Link>
      </div>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? <p className="mt-8 text-slate-500">Loading patients...</p> : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {patients.map((p) => (
            <div key={p.id} className="card p-5">
              <p className="font-bold text-slate-900">{p.name}</p>
              <p className="text-xs text-slate-500">{p.disease ?? '-'} · {p.department ?? '-'}</p>
              <p className="mt-1 text-sm text-slate-600">
                Bed: <span className="font-semibold">{p.bed?.label ?? '-'}</span>
                {p.bed?.ward ? ` · ${p.bed.ward}` : ''}
              </p>
              {p.latestVital ? (
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg bg-red-50 p-2"><p className="text-[11px] text-red-500">Heart Rate</p><p className="font-bold text-red-800">{p.latestVital.heartRate} bpm</p></div>
                  <div className="rounded-lg bg-sky-50 p-2"><p className="text-[11px] text-sky-500">SpO2</p><p className="font-bold text-sky-800">{p.latestVital.spo2}%</p></div>
                  <div className="rounded-lg bg-amber-50 p-2"><p className="text-[11px] text-amber-500">Temperature</p><p className="font-bold text-amber-800">{p.latestVital.temperature}°F</p></div>
                  <div className="rounded-lg bg-violet-50 p-2"><p className="text-[11px] text-violet-500">Blood Pressure</p><p className="font-bold text-violet-800">{p.latestVital.bloodPressure}</p></div>
                  <p className="col-span-2 text-[11px] text-slate-400">
                    Recorded by {p.latestVital.recordedBy ?? '-'} · {formatDate(p.latestVital.createdAt)}
                  </p>
                </div>
              ) : (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">No vitals yet</p>
              )}
              <button onClick={() => setVitalPatient(p)} className="btn-primary mt-4 w-full !py-2 text-xs">Add Vitals</button>
            </div>
          ))}
          {patients.length === 0 && <p className="text-slate-500">No admitted patients assigned to you.</p>}
        </div>
      )}

      {vitalPatient && (
        <Modal title={`Add Vitals — ${vitalPatient.name}`} onClose={() => setVitalPatient(null)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">Heart rate (bpm) *</label><input type="number" className="input" value={form.heartRate} onChange={(e) => update('heartRate', e.target.value)} required /></div>
              <div><label className="label">SpO2 (%) *</label><input type="number" className="input" value={form.spo2} onChange={(e) => update('spo2', e.target.value)} required /></div>
              <div><label className="label">Temperature (°F) *</label><input type="number" step="0.1" className="input" value={form.temperature} onChange={(e) => update('temperature', e.target.value)} required /></div>
              <div><label className="label">Blood pressure *</label><input className="input" placeholder="120/80" value={form.bloodPressure} onChange={(e) => update('bloodPressure', e.target.value)} required /></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save Vitals'}</button>
              <button type="button" onClick={() => setVitalPatient(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
