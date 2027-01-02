import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { useConfirm } from '../../hooks/useConfirm';
import { useToast } from '../../hooks/useToast';
import { Menu, LogOut, X, Sun, Moon } from 'lucide-react';

import BrandLogo from '../common/BrandLogo';

export default function DashboardLayout({ roleLabel, navItems, pageTitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, adminUser, logout, logoutAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const confirm = useConfirm();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');
  const activeProfile = isAdminRoute ? adminUser : currentUser;

  const handleLogout = async () => {
    const ok = await confirm({
      title: isAdminRoute ? 'Lock Admin Panel?' : 'Logout?',
      message: isAdminRoute
        ? 'You will need your passkey again to re-open the Admin Panel.'
        : 'Are you sure you want to sign out of your account?',
      confirmText: isAdminRoute ? 'Lock Panel' : 'Logout',
      variant: 'warning',
    });
    if (!ok) return;
    if (isAdminRoute) { logoutAdmin(); showToast('Admin panel locked.', 'info'); navigate('/admin'); }
    else { await logout(); showToast('You have been logged out.', 'info'); navigate('/login'); }
  };

  const initials = (activeProfile?.name || 'MC').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="dashboard-shell">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand flex justify-between items-center">
          <BrandLogo variant="light" />
          <button type="button" className="dashboard-menu-btn" style={{ borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }} onClick={() => setSidebarOpen(false)} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="sidebar-role-pill">{roleLabel}</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <button type="button" onClick={handleLogout} className="sidebar-link">
            <LogOut size={17} />
            <span>{isAdminRoute ? 'Lock Admin' : 'Logout'}</span>
          </button>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="flex items-center gap-3">
            <button type="button" className="dashboard-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Menu"><Menu size={19} /></button>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 600 }}>{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div style={{ textAlign: 'right' }}>
              <div className="text-sm font-semibold">{activeProfile?.name || 'User'}</div>
              {activeProfile?.email && activeProfile.email !== 'admin' && <div className="text-xs text-secondary">{activeProfile.email}</div>}
            </div>
            <div className="dashboard-avatar" style={{ overflow: 'hidden' }}>
              {activeProfile?.photoURL ? (
                <img src={activeProfile.photoURL} alt={activeProfile.name} className="user-avatar-img" referrerPolicy="no-referrer" />
              ) : initials}
            </div>
          </div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
