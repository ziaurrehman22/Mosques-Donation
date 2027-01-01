import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useConfirm } from '../../hooks/useConfirm';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTE } from '../../utils/constants';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Mosques', to: '/mosques' },
  { label: 'Requirements', to: '/requirements' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About Us', to: '/about' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { getUserMosque } = useMosques();
  const confirm = useConfirm();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const ok = await confirm({
      title: 'Logout?',
      message: 'Are you sure you want to sign out of your account?',
      confirmText: 'Logout',
      variant: 'warning',
    });
    if (!ok) return;
    await logout();
    setMenuOpen(false);
    showToast('You have been logged out.', 'info');
    navigate('/');
  };
  const ownsMosque = Boolean(getUserMosque(currentUser));
  const dashboardRoute = currentUser ? (ownsMosque ? '/committee' : ROLE_HOME_ROUTE[currentUser.role] || '/') : '/login';
  const initials = (currentUser?.name || 'U').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <BrandLogo showTagline />
        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardRoute} className="nav-user-pill" title="Open Dashboard">
                <span className="nav-user-avatar">
                  {currentUser?.photoURL ? (
                    <img src={currentUser.photoURL} alt={currentUser.name} className="user-avatar-img" referrerPolicy="no-referrer" />
                  ) : initials}
                </span>
                <span>{currentUser?.name?.split(' ')[0] || 'Dashboard'}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm"><LogOut size={15} /> Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Login</Link>
              <Link to="/register-mosque" className="btn btn-primary">Register Mosque</Link>
            </>
          )}
        </div>
        <button type="button" className="nav-mobile-toggle" onClick={() => setMenuOpen((p) => !p)} aria-label="Toggle menu">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-links">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `mobile-menu-link ${isActive ? 'active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/contact" onClick={() => setMenuOpen(false)} className={({ isActive }) => `mobile-menu-link ${isActive ? 'active' : ''}`}>Contact Us</NavLink>
        </div>
        <div className="mobile-menu-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardRoute} onClick={() => setMenuOpen(false)} className="btn btn-primary w-full"><LayoutDashboard size={16} /> Dashboard</Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline w-full">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-outline w-full">Login</Link>
              <Link to="/register-mosque" onClick={() => setMenuOpen(false)} className="btn btn-primary w-full">Register Mosque</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
