// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// C3: a role that opens a page of another role is sent to the Forbidden page.
export default function RoleGuard({ roles }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}
