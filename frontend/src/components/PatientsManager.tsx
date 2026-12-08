// ============================================================
// components/PatientsManager.tsx - Patient list with optional
// add / admit / discharge / delete. Admin uses canEdit=true,
// Owner uses read-only. Admitting assigns a bed + doctor.
// ============================================================
import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/client';
import type { Bed, Doctor, Patient } from '../types';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/format';

const emptyForm = {
  name: '',
  age: '',
  gender: 'Male',
  phone: '',
  bloodGroup: 'B+',
  address: '',
  disease: '',
  department: 'Medicine',
  doctorId: '',
  status: 'OUTPATIENT',
  bedId: '',
};

export default function PatientsManager({ canEdit }: { canEdit: boolean }) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/patients'),
      api.get('/doctors'),
      api.get('/beds'),
    ])
      .then(([p, d, b]) => {
        setPatients(p.data);
        setDoctors(d.data);
        setBeds(b.data);
      })
      .catch(() => setError('Failed to load patients.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (patient: Patient) => {
    setEditing(patient);
    setForm({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      phone: patient.phone ?? '',
      bloodGroup: patient.bloodGroup ?? 'B+',
      address: patient.address ?? '',
      disease: patient.disease ?? '',
      department: patient.department ?? 'Medicine',
      doctorId: patient.doctorId ? String(patient.doctorId) : '',
      status: patient.status,
      bedId: patient.bedId ? String(patient.bedId) : '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const base = {
        name: form.name,
        age: parseInt(form.age, 10) || 0,
        gender: form.gender,
        phone: form.phone || undefined,
        bloodGroup: form.bloodGroup,
        address: form.address || undefined,
        disease: form.disease || undefined,
        department: form.department,
        doctorId: form.doctorId ? parseInt(form.doctorId, 10) : undefined,
      };
      if (editing) {
        await api.patch(`/patients/${editing.id}`, {
          ...base,
          status: form.status,
          bedId:
            form.status === 'ADMITTED' && form.bedId
              ? parseInt(form.bedId, 10)
              : undefined,
        });
      } else {
        await api.post('/patients', base);
      }
      setShowModal(false);
      load();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to save patient.';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (patient: Patient) => {
    if (!window.confirm(`Delete patient ${patient.name}?`)) return;
    try {
      await api.delete(`/patients/${patient.id}`);
      load();
    } catch {
      setError('Failed to delete patient.');
    }
  };

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const filtered =
    statusFilter === 'ALL'
      ? patients
      : patients.filter((p) => p.status === statusFilter);

  // Beds that can be assigned: free beds + the patient's current bed
  const assignableBeds = beds.filter(
    (b) => !b.isOccupied || b.id === editing?.bedId,
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="mt-1 text-sm text-slate-500">
            {patients.filter((p) => p.status === 'ADMITTED').length} admitted ·{' '}
            {patients.filter((p) => p.status === 'DISCHARGED').length}{' '}
            discharged ·{' '}
            {patients.filter((p) => p.status === 'OUTPATIENT').length}{' '}
            outpatients
          </p>
        </div>
        {canEdit && (
          <button onClick={openCreate} className="btn-primary">
            + Add Patient
          </button>
        )}
      </div>

      {/* Status filter tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {['ALL', 'ADMITTED', 'DISCHARGED', 'OUTPATIENT'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              statusFilter === s
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 shadow-sm hover:bg-slate-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading patients...</p>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead>
              <tr className="table-head">
                <th className="table-cell">Patient</th>
                <th className="table-cell">Disease / Department</th>
                <th className="table-cell">Doctor</th>
                <th className="table-cell">Bed</th>
                <th className="table-cell">Admitted</th>
                <th className="table-cell">Status</th>
                {canEdit && <th className="table-cell text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="table-cell">
                    <p className="font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.age} yrs · {p.gender} · {p.bloodGroup ?? '-'} ·{' '}
                      {p.phone ?? '-'}
                    </p>
                  </td>
                  <td className="table-cell">
                    <p>{p.disease ?? '-'}</p>
                    <p className="text-xs text-slate-500">{p.department ?? '-'}</p>
                  </td>
                  <td className="table-cell">{p.doctor?.user.name ?? '-'}</td>
                  <td className="table-cell">{p.bed?.label ?? '-'}</td>
                  <td className="table-cell">{formatDate(p.admittedAt)}</td>
                  <td className="table-cell">
                    <StatusBadge status={p.status} />
                  </td>
                  {canEdit && (
                    <td className="table-cell text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="btn-secondary !px-3 !py-1.5 text-xs"
                        >
                          Edit / Admit
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td className="table-cell text-slate-500" colSpan={7}>
                    No patients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal
          title={editing ? `Edit Patient — ${editing.name}` : 'Add Patient'}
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
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label">Age *</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={form.age}
                  onChange={(e) => update('age', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">Gender</label>
                <select
                  className="input"
                  value={form.gender}
                  onChange={(e) => update('gender', e.target.value)}
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="label">Blood group</label>
                <select
                  className="input"
                  value={form.bloodGroup}
                  onChange={(e) => update('bloodGroup', e.target.value)}
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Phone</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Department</label>
                <select
                  className="input"
                  value={form.department}
                  onChange={(e) => update('department', e.target.value)}
                >
                  {[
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
                  ].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Disease / problem</label>
              <input
                className="input"
                value={form.disease}
                onChange={(e) => update('disease', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Address</label>
              <input
                className="input"
                value={form.address}
                onChange={(e) => update('address', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Assigned doctor</label>
              <select
                className="input"
                value={form.doctorId}
                onChange={(e) => update('doctorId', e.target.value)}
              >
                <option value="">— None —</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.user.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>

            {editing && (
              <>
                <div>
                  <label className="label">Status</label>
                  <select
                    className="input"
                    value={form.status}
                    onChange={(e) => update('status', e.target.value)}
                  >
                    <option value="OUTPATIENT">OUTPATIENT</option>
                    <option value="ADMITTED">ADMITTED</option>
                    <option value="DISCHARGED">DISCHARGED</option>
                  </select>
                </div>
                {form.status === 'ADMITTED' && (
                  <div>
                    <label className="label">Assign bed</label>
                    <select
                      className="input"
                      value={form.bedId}
                      onChange={(e) => update('bedId', e.target.value)}
                    >
                      <option value="">— Select a free bed —</option>
                      {assignableBeds.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.label} ({b.type} · {b.ward})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Patient'}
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
