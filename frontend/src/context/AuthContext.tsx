// ============================================================
// context/AuthContext.tsx - Keeps track of who is logged in.
// Any component can call useAuth() to get the current user,
// login() and logout() functions.
// The token + user info are saved in localStorage so the user
// stays logged in after refreshing the page.
// ============================================================
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import api from '../api/client';
import type { AuthUser } from '../types';

export type LoginResult =
  | { otpRequired: true; email: string }
  | { otpRequired: false; user: AuthUser };

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyCode: (email: string, code: string) => Promise<AuthUser>;
  register: (data: Record<string, unknown>) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? (JSON.parse(saved) as AuthUser) : null;
  });

  const saveSession = (accessToken: string, loggedInUser: AuthUser) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.otpRequired) {
      return { otpRequired: true, email: res.data.email ?? email };
    }
    return { otpRequired: false, user: saveSession(res.data.accessToken, res.data.user) };
  };

  const verifyCode = async (email: string, code: string) => {
    const res = await api.post('/auth/verify-code', { email, code });
    return saveSession(res.data.accessToken, res.data.user);
  };

  const register = async (data: Record<string, unknown>) => {
    const res = await api.post('/auth/register', data);
    return saveSession(res.data.accessToken, res.data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, verifyCode, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

// Where each role lands after login
export function homePathForRole(role: string): string {
  switch (role) {
    case 'OWNER':
      return '/owner';
    case 'ADMIN':
      return '/admin';
    case 'DOCTOR':
      return '/doctor';
    case 'PATIENT':
      return '/patient';
    default:
      return '/';
  }
}
