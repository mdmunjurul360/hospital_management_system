// pages/public/Ambulance.tsx - Public ambulance booking form.
import { useState, type FormEvent } from 'react';
import api from '../../api/client';
import { todayString } from '../../utils/format';

export default function Ambulance() {
  const [form, setForm] = useState({
    patientName: '', phone: '', pickupAddress: '',
    destination: 'Aru Care Hospital', date: todayString(), time: '', note: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (f: string, v: string) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await api.post('/ambulance', {
        patientName: form.patientName,
        phone: form.phone,
        pickupAddress: form.pickupAddress,
        destination: form.destination || undefined,
        date: form.date,
        time: form.time,
        note: form.note || undefined,
      });
      setSuccess(true);
    } catch {
      setError('Failed to submit booking. Please call our hotline 09612-000001.');
    } finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Book an Ambulance</h1>
      <p className="mt-1 text-slate-600">24/7 ambulance service — fill the form and we will call you back to confirm.</p>

      {success ? (
        <div className="card mt-8 p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">✓</div>
          <h2 className="text-xl font-bold text-slate-900">Booking received!</h2>
          <p className="mt-2 text-sm text-slate-600">
            Thank you, {form.patientName}. Our team will call {form.phone} shortly to confirm your ambulance.
            For emergencies call <span className="font-semibold">09612-000001</span> directly.
          </p>
          <button onClick={() => setSuccess(false)} className="btn-secondary mt-6">Book another</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card mt-8 space-y-4 p-6">
          {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Patient name *</label><input className="input" value={form.patientName} onChange={(e) => update('patientName', e.target.value)} required /></div>
            <div><label className="label">Phone number *</label><input className="input" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => update('phone', e.target.value)} required /></div>
          </div>
          <div><label className="label">Pickup address *</label><input className="input" value={form.pickupAddress} onChange={(e) => update('pickupAddress', e.target.value)} required /></div>
          <div><label className="label">Destination</label><input className="input" value={form.destination} onChange={(e) => update('destination', e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Date *</label><input type="date" className="input" value={form.date} onChange={(e) => update('date', e.target.value)} required /></div>
            <div><label className="label">Time *</label><input type="time" className="input" value={form.time} onChange={(e) => update('time', e.target.value)} required /></div>
          </div>
          <div><label className="label">Note (optional)</label><input className="input" placeholder="e.g. patient needs oxygen support" value={form.note} onChange={(e) => update('note', e.target.value)} /></div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Submitting...' : 'Request Ambulance'}</button>
        </form>
      )}
    </div>
  );
}
