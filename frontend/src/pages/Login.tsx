// ============================================================
// pages/Login.tsx - Two-step login for all roles.
// Step 1: email + password. Step 2 (real accounts): the
// 6-digit code emailed to the user. Demo accounts
// (@carepoint.com) skip step 2 and go straight to dashboard.
// ============================================================
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homePathForRole } from '../context/AuthContext';

function serverMessage(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data?.message;
  if (Array.isArray(msg)) return msg.join(', ');
  return msg || fallback;
}

export default function Login() {
  const { login, verifyCode } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<'credentials' | 'code'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.otpRequired) {
        setStep('code');
        setCode('');
        setResendIn(60);
        setNotice(`A 6-digit verification code was sent to ${result.email}. It expires in 10 minutes.`);
      } else {
        navigate(homePathForRole(result.user.role));
      }
    } catch (err) {
      setError(serverMessage(err, 'Invalid email or password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await verifyCode(email, code.trim());
      navigate(homePathForRole(user.role));
    } catch (err) {
      setError(serverMessage(err, 'Wrong code. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      setResendIn(60);
      setNotice(`A new code was sent to ${email}.`);
    } catch (err) {
      setError(serverMessage(err, 'Could not resend the code.'));
    } finally {
      setLoading(false);
    }
  };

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
            {step === 'credentials' ? 'Log in to your account' : 'Enter the code from your email'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        {notice && step === 'code' && (
          <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>
        )}

        {step === 'credentials' ? (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" className="input" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="label" htmlFor="password">Password</label>
                <input id="password" type="password" className="input" placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? 'Checking...' : 'Log in'}
              </button>
              <p className="text-center text-xs text-slate-400">
                For your security, a verification code will be emailed to you.
              </p>
            </form>
            <p className="mt-4 text-center text-sm text-slate-600">
              New patient?{' '}
              <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                Create an account
              </Link>
            </p>
            <div className="mt-6 rounded-lg bg-slate-50 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Demo accounts (password: password123, no code needed)
              </p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => fillDemo('owner@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">Owner</button>
                <button onClick={() => fillDemo('admin@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">Admin</button>
                <button onClick={() => fillDemo('doctor@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">Doctor</button>
                <button onClick={() => fillDemo('patient@carepoint.com')} className="btn-secondary !px-3 !py-1.5 text-xs">Patient</button>
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="label" htmlFor="code">Verification code</label>
              <input id="code" inputMode="numeric" autoComplete="one-time-code"
                className="input text-center text-2xl font-bold tracking-[0.5em]"
                placeholder="------" maxLength={6} value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading || code.length !== 6}>
              {loading ? 'Verifying...' : 'Verify and log in'}
            </button>
            <div className="flex items-center justify-between text-sm">
              <button type="button" className="font-semibold text-brand-700 hover:underline"
                onClick={() => { setStep('credentials'); setError(''); setNotice(''); }}>
                Back
              </button>
              <button type="button" disabled={resendIn > 0 || loading}
                className="font-semibold text-brand-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                onClick={handleResend}>
                {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
