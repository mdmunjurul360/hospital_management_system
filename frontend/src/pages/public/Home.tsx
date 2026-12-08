// ============================================================
// pages/public/Home.tsx - Public home page of the hospital.
// Hero section, quick stats, featured doctors and services
// (loaded live from the backend's public API).
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import type { Doctor, Service } from '../../types';
import { formatTaka } from '../../utils/format';

export default function Home() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    api.get('/public/doctors').then((res) => setDoctors(res.data)).catch(() => {});
    api.get('/public/services').then((res) => setServices(res.data)).catch(() => {});
  }, []);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="max-w-2xl">
            <p className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              24/7 Emergency · ICU · Surgery
            </p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
              Your health,
              <br />
              our responsibility.
            </h1>
            <p className="mt-4 text-lg text-brand-100">
              Aru Care Hospital brings specialist doctors, modern diagnostics
              and compassionate care together — book your serial online in
              minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-800 shadow transition hover:bg-brand-50"
              >
                Book an Appointment
              </Link>
              <Link
                to="/doctors"
                className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Find a Doctor
              </Link>
            </div>
          </div>
          <img
            src="/images/hospital-hero.jpg"
            alt="Aru Care Hospital front with ambulance and doctors"
            className="w-full rounded-2xl object-cover shadow-2xl"
          />
          </div>

          {/* Quick stats */}
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { value: `${doctors.length || 10}+`, label: 'Specialist Doctors' },
              { value: '43', label: 'Beds incl. ICU & Cabin' },
              { value: '24/7', label: 'Emergency & Pharmacy' },
              { value: '12+', label: 'Diagnostic Tests' },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl bg-white/10 px-5 py-4 backdrop-blur"
              >
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-sm text-brand-100">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Featured doctors ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Our Doctors</h2>
            <p className="mt-1 text-slate-600">
              Experienced specialists across every department
            </p>
          </div>
          <Link to="/doctors" className="btn-secondary hidden sm:inline-flex">
            View all doctors
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.slice(0, 4).map((doc) => (
            <div key={doc.id} className="card p-5">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
                {doc.user.name.replace('Dr. ', '').charAt(0)}
              </div>
              <h3 className="font-bold text-slate-900">{doc.user.name}</h3>
              <p className="text-sm font-medium text-brand-700">
                {doc.specialization}
              </p>
              <p className="mt-1 text-sm text-slate-500">{doc.qualification}</p>
              <p className="mt-3 text-sm text-slate-600">
                Consultation: {formatTaka(doc.consultationFee)}
              </p>
            </div>
          ))}
          {doctors.length === 0 && (
            <p className="text-slate-500">Loading doctors...</p>
          )}
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-slate-900">Our Services</h2>
          <p className="mt-1 text-slate-600">
            Complete care under one roof
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.slice(0, 8).map((s) => (
              <div key={s.id} className="card p-5">
                <h3 className="font-bold text-slate-900">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {s.description}
                </p>
                {s.price > 0 && (
                  <p className="mt-3 text-sm font-semibold text-brand-700">
                    From {formatTaka(s.price)}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/services" className="btn-primary">
              See all services
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl bg-brand-700 px-6 py-10 text-center text-white sm:px-12">
          <h2 className="text-3xl font-bold">Need to see a doctor?</h2>
          <p className="mx-auto mt-2 max-w-xl text-brand-100">
            Create a free patient account and book your serial online. No
            waiting in line — arrive at your serial time.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-brand-800 transition hover:bg-brand-50"
          >
            Register & Book Now
          </Link>
        </div>
      </section>
    </div>
  );
}
