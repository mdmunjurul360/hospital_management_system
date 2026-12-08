// ============================================================
// components/ProtectedRoute.tsx - Guards a page so only
// logged-in users with the right role can see it.
// Example: <ProtectedRoute roles={['ADMIN']}>...</ProtectedRoute>
// If not logged in -> go to /login. Wrong role -> go home.
// ============================================================
import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth, homePathForRole } from '../context/AuthContext';
import type { Role } from '../types';

export default function ProtectedRoute({
  roles,
  children,
}: {
  roles: Role[];
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }
  return <>{children}</>;
}
