import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute() {
  const { admin, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center"><span className="loading loading-spinner loading-lg text-success" /></div>;
  return admin ? <Outlet /> : <Navigate to="/login" replace />;
}
