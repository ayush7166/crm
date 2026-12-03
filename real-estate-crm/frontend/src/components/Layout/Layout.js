import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Layout({ children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const mainNav = [
    { path: '/dashboard', icon: '◈', label: 'Dashboard', exact: true },
    { path: '/leads',     icon: '◉', label: 'All Leads' },
    { path: '/leads/new', icon: '⊕', label: 'Add Lead' },
  ];

  const adminNav = user?.role === 'admin'
    ? [{ path: '/users', icon: '◎', label: 'Users' }]
    : [];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🏠</div>
          <div className="sidebar-logo-text">
            <h1>RealEstate CRM</h1>
            <p>Lead Management</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu</div>
          {mainNav.map(({ path, icon, label, exact }) => (
            <NavLink
              key={path}
              to={path}
              end={exact}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </NavLink>
          ))}

          {adminNav.length > 0 && (
            <>
              <div className="nav-section-label" style={{ marginTop: 8 }}>Admin</div>
              {adminNav.map(({ path, icon, label }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                  <span className="nav-icon">{icon}</span>
                  {label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* User section */}
        <div className="sidebar-user">
          <div className="sidebar-user-card">
            <div className="sidebar-avatar">{initials}</div>
            <span className="sidebar-user-name">{user?.name}</span>
            <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          </div>
          <div className="sidebar-user-actions">
            <button
              className="btn-sidebar-action"
              onClick={() => navigate('/change-password')}
            >
              🔐 Change Password
            </button>
            <button
              className="btn-sidebar-action btn-sidebar-logout"
              onClick={handleLogout}
            >
              ⎋ Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <span className="topbar-title">Real Estate CRM</span>
          <div className="topbar-actions">
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/leads/new')}>
              + New Lead
            </button>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
