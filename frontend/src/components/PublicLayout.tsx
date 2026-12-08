// ============================================================
// components/PublicLayout.tsx - Layout for the public website:
// top navigation bar + footer. Used by Home, Doctors,
// Services and Tests pages (no login needed).
// ============================================================
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth, homePathForRole } from '../context/AuthContext';

export default function PublicLayout() {
  const { user } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* ---------- Top navigation ---------- */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-lg font-extrabold text-white">
              +
            </div>
            <div>
              <p className="text-base font-bold leading-tight text-slate-900">
                Aru Care Hospital
              </p>
              <p className="text-xs text-slate-500">Care with compassion</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <NavLink to="/doctors" className={navClass}>
              Doctors
            </NavLink>
            <NavLink to="/services" className={navClass}>
              Services
            </NavLink>
            <NavLink to="/tests" className={navClass}>
              Tests
            </NavLink>
            <NavLink to="/ambulance" className={navClass}>
              Ambulance
            </NavLink>
            <NavLink to="/blood-bank" className={navClass}>
              Blood Bank
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link to={homePathForRole(user.role)} className="btn-primary">
                My Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile nav row */}
        <nav className="flex gap-1 overflow-x-auto px-4 pb-3 md:hidden">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/doctors" className={navClass}>
            Doctors
          </NavLink>
          <NavLink to="/services" className={navClass}>
            Services
          </NavLink>
          <NavLink to="/tests" className={navClass}>
            Tests
          </NavLink>
          <NavLink to="/ambulance" className={navClass}>
            Ambulance
          </NavLink>
          <NavLink to="/blood-bank" className={navClass}>
            Blood Bank
          </NavLink>
        </nav>
      </header>

      {/* ---------- Page content ---------- */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="bg-brand-900 text-brand-100">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-white">Aru Care Hospital</p>
            <p className="mt-2 text-sm">
              House 12, Road 5, Dhanmondi, Dhaka-1205
              <br />
              Hotline: 09612-000000 (24/7)
              <br />
              Email: info@carepoint.com
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Quick Links</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                <Link to="/doctors" className="hover:text-white">
                  Find a Doctor
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/tests" className="hover:text-white">
                  Diagnostic Tests
                </Link>
              </li>
              <li>
                <Link to="/ambulance" className="hover:text-white">
                  Book an Ambulance
                </Link>
              </li>
              <li>
                <Link to="/blood-bank" className="hover:text-white">
                  Blood Bank
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Book an Appointment
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Emergency</p>
            <p className="mt-2 text-sm">
              Our emergency department is open 24 hours, 7 days a week.
              For ambulance: 09612-000001
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs">
          © {new Date().getFullYear()} Aru Care Hospital. All rights reserved.
          Developed by{' '}
          <a
            href="https://munjurul.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-white underline-offset-2 hover:underline"
          >
            Munjurul
          </a>
        </div>
      </footer>
    </div>
  );
}
