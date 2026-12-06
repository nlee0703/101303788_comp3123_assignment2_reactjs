import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Login and signup pages: a user who is already logged in goes to the employee list
export default function PublicOnlyRoute() {
  const { isLoggedIn } = useAuth();
  if (isLoggedIn) return <Navigate to="/employees" replace />;
  return <Outlet />;
}
