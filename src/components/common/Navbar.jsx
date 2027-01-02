import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Sun, Moon, HeartHandshake } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../../hooks/useAuth';
import { useMosques } from '../../hooks/useMosques';
import { useTheme } from '../../context/ThemeContext';
import { useConfirm } from '../../hooks/useConfirm';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTE, ROLES } from '../../utils/constants';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Mosques', to: '/mosques' },
  { label: 'Campaigns', to: '/requirements' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { getUserMosque } = useMosques();
  const { isDark, toggleTheme } = useTheme();
  const confirm = useConfirm();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const ownsMosque = Boolean(getUserMosque(currentUser));
  const isCommittee = currentUser?.role === ROLES.COMMITTEE || ownsMosque;
  const dashboardRoute = currentUser ? (isCommittee ? '/committee' : ROLE_HOME_ROUTE[currentUser.role] || '/') : '/login';
  const initials = (currentUser?.name || 'U').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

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

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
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
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {!isCommittee && (
            <Link to="/donate" className="btn btn-gold btn-sm">
              <HeartHandshake size={15} /> Donate
            </Link>
          )}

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
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm" aria-label="Logout">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register-mosque" className="btn btn-primary btn-sm">Register Mosque</Link>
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
          <button
            type="button"
            onClick={toggleTheme}
            className="mobile-menu-link flex items-center gap-2"
            style={{ width: '100%', textAlign: 'left' }}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
        <div className="mobile-menu-actions">
          {!isCommittee && (
            <Link to="/donate" onClick={() => setMenuOpen(false)} className="btn btn-gold w-full">
              <HeartHandshake size={16} /> Donate Now
            </Link>
          )}
          {isAuthenticated ? (
            <>
              <Link to={dashboardRoute} onClick={() => setMenuOpen(false)} className="btn btn-primary w-full">Open Dashboard</Link>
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
