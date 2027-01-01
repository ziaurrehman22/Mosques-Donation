import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Menu, LogOut, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../hooks/useAuth';

export default function DashboardLayout({ roleLabel, navItems, pageTitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, adminUser, logout, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');
  const activeProfile = isAdminRoute ? adminUser : currentUser;

  const handleLogout = () => {
    if (isAdminRoute) { logoutAdmin(); navigate('/admin'); }
    else { logout(); navigate('/login'); }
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
            <div style={{ textAlign: 'right' }}>
              <div className="text-sm font-semibold">{activeProfile?.name || 'User'}</div>
              {activeProfile?.email && activeProfile.email !== 'admin' && <div className="text-xs text-secondary">{activeProfile.email}</div>}
            </div>
            <div className="dashboard-avatar">{initials}</div>
          </div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
