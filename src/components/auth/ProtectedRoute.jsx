import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTE } from '../../utils/constants';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (allowedRoles.length && !allowedRoles.includes(currentUser.role)) return <Navigate to={ROLE_HOME_ROUTE[currentUser.role] || '/'} replace />;
  return children;
}
