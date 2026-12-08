// ============================================================
// components/DoctorsManager.tsx - Doctor list with optional
// add/edit/delete. Admin uses it with canEdit=true, Owner
// uses it read-only (canEdit=false).
// ============================================================
import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/client';
import type { Doctor } from '../types';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { formatTaka } from '../utils/format';

const DEPARTMENTS = [
  'Cardiology',
  'Medicine',
  'Surgery',
  'Gynecology',
  'Pediatrics',
  'Neurology',
  'Orthopedics',
  'ENT',
  'Dermatology',
  'Emergency',
];

const emptyForm = {
  name: '',
  email: '',
  password: '',
  department: 'Medicine',
  specialization: '',
  qualification: '',
  consultationFee: '800',
  phone: '',
  isActive: true,
};

export default function DoctorsManager({ canEdit }: { canEdit: boolean }) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setError('Failed to load doctors.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (doc: Doctor) => {
    setEditing(doc);
    setForm({
      name: doc.user.name,
      email: doc.user.email,
      password: '',
      department: doc.department,
      specialization: doc.specialization,
      qualification: doc.qualification,
      consultationFee: String(doc.consultationFee),
      phone: doc.phone ?? '',
      isActive: doc.isActive,
    });
    setShowModal(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: form.name,
        email: form.email,
        department: form.department,
        specialization: form.specialization,
        qualification: form.qualification,
        consultationFee: parseInt(form.consultationFee, 10) || 0,
        phone: form.phone || undefined,
        isActive: form.isActive,
      };
      if (editing) {
        await api.patch(`/doctors/${editing.id}`, payload);
      } else {
        await api.post('/doctors', { ...payload, password: form.password });
      }
      setShowModal(false);
      load();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to save doctor.';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doc: Doctor) => {
    if (!window.confirm(`Delete ${doc.user.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/doctors/${doc.id}`);
      load();
    } catch {
      setError('Failed to delete doctor.');
    }
  };

  const update = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="mt-1 text-sm text-slate-500">
            {doctors.length} doctors in the hospital
          </p>
        </div>
        {canEdit && (
          <button onClick={openCreate} className="btn-primary">
            + Add Doctor
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading doctors...</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Doctor</th>
                <th className="table-cell">Department</th>
                <th className="table-cell">Qualification</th>
                <th className="table-cell">Fee</th>
                <th className="table-cell">Status</th>
                {canEdit && <th className="table-cell text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50">
                  <td className="table-cell">
                    <p className="font-medium text-slate-900">{doc.user.name}</p>
                    <p className="text-xs text-slate-500">
                      {doc.specialization} · {doc.user.email}
                    </p>
                  </td>
                  <td className="table-cell">{doc.department}</td>
                  <td className="table-cell">{doc.qualification}</td>
                  <td className="table-cell">{formatTaka(doc.consultationFee)}</td>
                  <td className="table-cell">
                    <StatusBadge status={doc.isActive ? 'Active' : 'Inactive'} />
                  </td>
                  {canEdit && (
                    <td className="table-cell text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(doc)}
                          className="btn-secondary !px-3 !py-1.5 text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(doc)}
                          className="btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal
          title={editing ? 'Edit Doctor' : 'Add Doctor'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="label">Full name *</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                required
              />
            </div>
            {!editing && (
              <div>
                <label className="label">Password * (min 6 characters)</label>
                <input
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Department *</label>
                <select
                  className="input"
                  value={form.department}
                  onChange={(e) => update('department', e.target.value)}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Consultation fee (৳)</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={form.consultationFee}
                  onChange={(e) => update('consultationFee', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">Specialization *</label>
              <input
                className="input"
                placeholder="e.g. Heart Specialist"
                value={form.specialization}
                onChange={(e) => update('specialization', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Qualification *</label>
              <input
                className="input"
                placeholder="e.g. MBBS, FCPS (Cardiology)"
                value={form.qualification}
                onChange={(e) => update('qualification', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </div>
            {editing && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => update('isActive', e.target.checked)}
                />
                Active (shown on public website)
              </label>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Doctor'}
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
