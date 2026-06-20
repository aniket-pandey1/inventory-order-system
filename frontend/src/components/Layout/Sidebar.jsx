import { NavLink } from 'react-router-dom';
import {
  IoGridOutline,
  IoCubeOutline,
  IoPeopleOutline,
  IoCartOutline,
  IoStatsChartOutline,
} from 'react-icons/io5';

const navItems = [
  { path: '/', icon: <IoGridOutline />, label: 'Dashboard' },
  { path: '/products', icon: <IoCubeOutline />, label: 'Products' },
  { path: '/customers', icon: <IoPeopleOutline />, label: 'Customers' },
  { path: '/orders', icon: <IoCartOutline />, label: 'Orders' },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && <div className="mobile-overlay" onClick={onClose}></div>}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">IV</div>
          <div>
            <div className="sidebar-title">InvenTrack</div>
            <div className="sidebar-subtitle">Inventory Management</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 34, height: 34, borderRadius: 'var(--radius-md)',
              background: 'var(--accent-gradient)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 700, color: 'white'
            }}>
              <IoStatsChartOutline />
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>v1.0.0</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>Production</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
