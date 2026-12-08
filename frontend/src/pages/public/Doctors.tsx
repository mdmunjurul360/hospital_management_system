// ============================================================
// pages/public/Doctors.tsx - Public doctor directory with
// search by name/department. Data comes from /public/doctors.
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Doctor } from '../../types';
import { formatTaka } from '../../utils/format';

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter((d) => {
    const q = search.toLowerCase();
    return (
      d.user.name.toLowerCase().includes(q) ||
      d.department.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Our Doctors</h1>
      <p className="mt-1 text-slate-600">
        {doctors.length} specialist doctors available for consultation
      </p>

      <div className="mt-6 max-w-md">
        <input
          className="input"
          placeholder="Search by name, department or specialty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="mt-10 text-slate-500">Loading doctors...</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <div key={doc.id} className="card p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">
                  {doc.user.name.replace('Dr. ', '').charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {doc.user.name}
                  </h3>
                  <p className="text-sm font-medium text-brand-700">
                    {doc.specialization}
                  </p>
                  <p className="text-sm text-slate-500">{doc.qualification}</p>
                </div>
              </div>
              <div className="mt-4 space-y-1 text-sm text-slate-600">
                <p>
                  <span className="font-medium text-slate-800">Department:</span>{' '}
                  {doc.department}
                </p>
                <p>
                  <span className="font-medium text-slate-800">Fee:</span>{' '}
                  {formatTaka(doc.consultationFee)}
                </p>
                {doc.phone && (
                  <p>
                    <span className="font-medium text-slate-800">Phone:</span>{' '}
                    {doc.phone}
                  </p>
                )}
              </div>
              <Link to="/register" className="btn-primary mt-5 w-full">
                Book Appointment
              </Link>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-slate-500">No doctors match your search.</p>
          )}
        </div>
      )}
    </div>
  );
}
