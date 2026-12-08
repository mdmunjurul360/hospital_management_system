// ============================================================
// pages/patient/BookAppointment.tsx - Book a serial with a
// doctor: choose doctor, date, time slot and reason.
// The backend assigns the serial number automatically.
// ============================================================
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import type { Doctor } from '../../types';
import { formatTaka, todayString } from '../../utils/format';

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
];

export default function BookAppointment() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [form, setForm] = useState({
    doctorId: '',
    date: todayString(),
    timeSlot: '10:00 AM',
    reason: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/doctors')
      .then((res) => setDoctors(res.data.filter((d: Doctor) => d.isActive)))
      .catch(() => setError('Failed to load doctors.'));
  }, []);

  const selectedDoctor = doctors.find(
    (d) => d.id === parseInt(form.doctorId, 10),
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await api.post('/appointments', {
        doctorId: parseInt(form.doctorId, 10),
        date: form.date,
        timeSlot: form.timeSlot,
        reason: form.reason || undefined,
      });
      setSuccess(
        `Appointment booked! Your serial number is #${res.data.serialNo}. ` +
          `Please arrive a little before ${form.timeSlot}.`,
      );
      setTimeout(() => navigate('/patient/appointments'), 1800);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to book appointment.';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setSaving(false);
    }
  };

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">Book Appointment</h1>
      <p className="mt-1 text-sm text-slate-500">
        Choose a doctor and time — your serial number is automatic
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

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6">
        <div>
          <label className="label">Doctor *</label>
          <select
            className="input"
            value={form.doctorId}
            onChange={(e) => update('doctorId', e.target.value)}
            required
          >
            <option value="">— Select a doctor —</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.user.name} — {d.specialization} ({d.department})
              </option>
            ))}
          </select>
          {selectedDoctor && (
            <p className="mt-2 text-sm text-slate-600">
              {selectedDoctor.qualification} · Consultation fee:{' '}
              <span className="font-semibold text-brand-700">
                {formatTaka(selectedDoctor.consultationFee)}
              </span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Date *</label>
            <input
              type="date"
              className="input"
              value={form.date}
              min={todayString()}
              onChange={(e) => update('date', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Time *</label>
            <select
              className="input"
              value={form.timeSlot}
              onChange={(e) => update('timeSlot', e.target.value)}
            >
              {TIME_SLOTS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Reason for visit</label>
          <textarea
            className="input min-h-[80px]"
            placeholder="e.g. Fever for 3 days, chest pain..."
            value={form.reason}
            onChange={(e) => update('reason', e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary w-full" disabled={saving}>
          {saving ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
}
