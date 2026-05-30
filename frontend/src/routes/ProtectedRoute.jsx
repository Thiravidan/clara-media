import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, accessToken } = useAuth();
  if (!accessToken) return <Navigate to="/login" replace />;
  if (!isAuthenticated) return <div className="p-8 text-center">Loading...</div>;
  return children;
}
