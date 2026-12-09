import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  FileText,
  LayoutDashboard,
  Menu,
  Receipt,
  Settings,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const SIDEBAR_ITEMS = [
  { key: 'dashboard', to: '/', label: 'Dashboard', icon: LayoutDashboard, enabled: true },
  { key: 'live', label: 'Live Monitoring', icon: Activity, enabled: false },
  { key: 'analytics', label: 'Energy Analytics', icon: BarChart3, enabled: false },
  { key: 'prediction', label: 'Prediction', icon: TrendingUp, enabled: false },
  { key: 'billing', label: 'Billing', icon: Receipt, enabled: false },
  { key: 'reports', label: 'Reports', icon: FileText, enabled: false },
  { key: 'settings', label: 'Settings', icon: Settings, enabled: false },
];

export default function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Zap size={18} strokeWidth={2.1} />
            </div>
            <div>
              <div className="brand-title">GridPulse</div>
              <div className="brand-subtitle">Energy Monitoring</div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu</div>
          {SIDEBAR_ITEMS.map(({ key, to, label, icon: Icon, enabled }) =>
            enabled ? (
              <NavLink
                key={key}
                to={to}
                end
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ) : (
              <div
                key={key}
                className="nav-link-disabled"
                aria-disabled="true"
              >
                <span className="nav-link-disabled-main">
                  <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                  <span>{label}</span>
                </span>
              </div>
            )
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-meta-title">Project Scope</div>
          <p className="sidebar-meta-text">
            AIoT Energy Monitoring &amp; Predictive Billing
            <br />
            Static Frontend Demo
          </p>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div className="topbar-breadcrumb">
              <span>GridPulse</span>
              <span>/</span>
              <strong>Dashboard</strong>
            </div>
          </div>

          <div className="topbar-right">
            <StatusBadge variant="neutral">DEMO MODE — SAMPLE DATA</StatusBadge>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
