// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// C2: a visitor who is logged out goes to /login. We pass the page he asked for
// in navigate state, so LoginPage can send him back there after login.
export default function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
