// ============================================================
// components/DashboardLayout.tsx - The shared layout for all
// logged-in dashboards: a sidebar on the left (menu changes
// per role) and the page content on the right.
// ============================================================
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';
import NotificationBell from './NotificationBell';

interface MenuItem {
  label: string;
  path: string;
  icon: string;
}

// Sidebar menu items for each role
const MENUS: Record<Role, MenuItem[]> = {
  OWNER: [
    { label: 'Overview', path: '/owner', icon: '▦' },
    { label: 'Reports', path: '/owner/reports', icon: '▥' },
    { label: 'Doctors', path: '/owner/doctors', icon: '✚' },
    { label: 'Patients', path: '/owner/patients', icon: '☰' },
    { label: 'Bed Map', path: '/owner/beds', icon: '▤' },
    { label: 'Pharmacy', path: '/owner/pharmacy', icon: '✙' },
    { label: 'Billing', path: '/owner/billing', icon: '৳' },
    { label: 'Lab Reports', path: '/owner/lab', icon: '⚗' },
    { label: 'Cameras', path: '/owner/cameras', icon: '◎' },
    { label: 'Ambulance', path: '/owner/ambulance', icon: '➕' },
    { label: 'Blood Bank', path: '/owner/bloodbank', icon: '♥' },
    { label: 'Audit Log', path: '/owner/audit', icon: '☷' },
  ],
  ADMIN: [
    { label: 'Overview', path: '/admin', icon: '▦' },
    { label: 'Doctors', path: '/admin/doctors', icon: '✚' },
    { label: 'Patients', path: '/admin/patients', icon: '☰' },
    { label: 'Bed Map', path: '/admin/beds', icon: '▤' },
    { label: 'Appointments', path: '/admin/appointments', icon: '▣' },
    { label: 'Pharmacy', path: '/admin/pharmacy', icon: '✙' },
    { label: 'Billing', path: '/admin/billing', icon: '৳' },
    { label: 'Lab Reports', path: '/admin/lab', icon: '⚗' },
    { label: 'Cameras', path: '/admin/cameras', icon: '◎' },
    { label: 'Ambulance', path: '/admin/ambulance', icon: '➕' },
    { label: 'Blood Bank', path: '/admin/bloodbank', icon: '♥' },
    { label: 'Audit Log', path: '/admin/audit', icon: '☷' },
  ],
  DOCTOR: [
    { label: 'Dashboard', path: '/doctor', icon: '▦' },
    { label: 'My Patients', path: '/doctor/patients', icon: '☰' },
    { label: 'Monitoring', path: '/doctor/monitoring', icon: '♥' },
    { label: 'Cameras', path: '/doctor/cameras', icon: '◎' },
    { label: 'Prescriptions', path: '/doctor/prescriptions', icon: '✎' },
    { label: 'Lab Reports', path: '/doctor/lab', icon: '⚗' },
  ],
  PATIENT: [
    { label: 'Dashboard', path: '/patient', icon: '▦' },
    { label: 'Book Appointment', path: '/patient/book', icon: '▣' },
    { label: 'My Appointments', path: '/patient/appointments', icon: '☰' },
    { label: 'My Prescriptions', path: '/patient/prescriptions', icon: '✎' },
    { label: 'Pharmacy', path: '/patient/pharmacy', icon: '✙' },
    { label: 'Lab Reports', path: '/patient/lab', icon: '⚗' },
    { label: 'My Bills', path: '/patient/bills', icon: '৳' },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const menu = MENUS[user.role];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      {/* ---------- Sidebar ---------- */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-brand-900 text-white md:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-lg font-extrabold text-brand-700">
            +
          </div>
          <div>
            <p className="text-base font-bold leading-tight">Aru Care</p>
            <p className="text-xs text-brand-200">Hospital</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path.split('/').length === 2}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-brand-800'
                    : 'text-brand-100 hover:bg-white/10'
                }`
              }
            >
              <span className="w-5 text-center">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-6 py-4">
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-brand-200">
            {user.role} · {user.email}
          </p>
          <button
            onClick={handleLogout}
            className="mt-3 w-full rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* ---------- Main content ---------- */}
      <div className="flex min-h-screen flex-1 flex-col md:pl-64">
        {/* Mobile top bar (sidebar hidden on small screens) */}
        <header className="flex items-center justify-between bg-brand-900 px-4 py-3 text-white md:hidden">
          <Link to="/" className="font-bold">
            + Aru Care Hospital
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold"
          >
            Log out
          </button>
        </header>
        {/* Mobile menu row */}
        <nav className="flex gap-2 overflow-x-auto bg-white px-4 py-2 shadow-sm md:hidden">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path.split('/').length === 2}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Top bar with notification bell (all screen sizes) */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
          <p className="text-sm font-medium text-slate-600">
            Welcome, <span className="font-semibold text-slate-900">{user.name}</span>
          </p>
          <NotificationBell />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
