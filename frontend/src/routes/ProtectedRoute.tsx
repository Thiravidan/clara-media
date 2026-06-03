import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, accessToken } = useAuth();
  if (!accessToken) return <Navigate to="/login" replace />;
  if (!isAuthenticated) return <div className="p-8 text-center">Loading...</div>;
  return children;
}
