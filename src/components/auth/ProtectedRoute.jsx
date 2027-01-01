import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { ROLE_HOME_ROUTE, ROLES } from '../../utils/constants';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { currentUser, isAuthenticated, authLoading } = useAuth();
  const { getUserMosque } = useMosques();
  const location = useLocation();

  if (authLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <div className="spinner" />
        <span className="text-sm text-secondary">Checking session...</span>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;

  const ownsMosque = Boolean(getUserMosque(currentUser));
  const effectiveRole = ownsMosque ? ROLES.COMMITTEE : currentUser.role;

  if (allowedRoles.length && !allowedRoles.includes(effectiveRole)) {
    return <Navigate to={ROLE_HOME_ROUTE[effectiveRole] || '/'} replace />;
  }

  return children;
}
