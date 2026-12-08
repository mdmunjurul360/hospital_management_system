// ============================================================
// pages/Login.tsx - Login page for all roles.
// After login, the user is sent to their role's dashboard.
// Demo accounts are listed at the bottom for easy testing.
// ============================================================
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homePathForRole } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(homePathForRole(user.role));
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Quick-fill buttons for the demo accounts
  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-extrabold text-white">
            +
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Aru Care Hospital</h1>
          <p className="mt-1 text-sm text-slate-500">
            Log in to your account
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          New patient?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </p>

        {/* Demo accounts for testing */}
        <div className="mt-6 rounded-lg bg-slate-50 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Demo accounts (password: password123)
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => fillDemo('owner@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">
              Owner
            </button>
            <button onClick={() => fillDemo('admin@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">
              Admin
            </button>
            <button onClick={() => fillDemo('doctor@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">
              Doctor
            </button>
            <button onClick={() => fillDemo('patient@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">
              Patient
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
