import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from './ui/LoadingSpinner';

export function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-rose-500/30 bg-[#141e27] p-8">
          <h1 className="text-xl font-bold text-white">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-400">
            This area requires an administrator account. Your current account has visitor read-only access.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
