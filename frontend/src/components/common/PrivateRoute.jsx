import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

export function PrivateRoute({ children }) {
  const { user } = useSelector((s) => s.auth);
  const location = useLocation();
  if (!user) return <Navigate to="/auth/login" state={{ from: location }} replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { user } = useSelector((s) => s.auth);
  const location = useLocation();
  if (!user) return <Navigate to="/auth/login" state={{ from: location }} replace />;
  if (!['admin', 'superadmin'].includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default PrivateRoute;
