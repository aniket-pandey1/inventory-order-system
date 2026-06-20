import { useState, useEffect } from 'react';
import {
  IoCubeOutline,
  IoPeopleOutline,
  IoCartOutline,
  IoCashOutline,
  IoWarningOutline,
  IoArrowForward,
} from 'react-icons/io5';
import { dashboardAPI } from '../../services/api';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await dashboardAPI.getSummary();
      setSummary(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard summary:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Products',
      value: summary?.total_products || 0,
      icon: <IoCubeOutline />,
      color: 'purple',
      link: '/products',
    },
    {
      label: 'Total Customers',
      value: summary?.total_customers || 0,
      icon: <IoPeopleOutline />,
      color: 'blue',
      link: '/customers',
    },
    {
      label: 'Total Orders',
      value: summary?.total_orders || 0,
      icon: <IoCartOutline />,
      color: 'green',
      link: '/orders',
    },
    {
      label: 'Total Revenue',
      value: `$${(summary?.total_revenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: <IoCashOutline />,
      color: 'orange',
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your inventory and order metrics</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
            </div>
            {stat.link && (
              <Link to={stat.link} className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }}>
                <IoArrowForward />
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <IoWarningOutline color="var(--warning)" />
            Low Stock Alerts
            {summary?.low_stock_count > 0 && (
              <span className="badge badge-warning">{summary.low_stock_count}</span>
            )}
          </h2>
          <Link to="/products" className="btn btn-secondary btn-sm">View All Products</Link>
        </div>

        {summary?.low_stock_products?.length > 0 ? (
          <div className="table-container" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.low_stock_products.map((product) => (
                  <tr key={product.id}>
                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                    <td><span className="sku-text">{product.sku}</span></td>
                    <td className="stock-low">{product.quantity_in_stock}</td>
                    <td>
                      {product.quantity_in_stock === 0 ? (
                        <span className="badge badge-danger">Out of Stock</span>
                      ) : (
                        <span className="badge badge-warning">Low Stock</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state" style={{ padding: 'var(--space-xl)' }}>
            <p style={{ color: 'var(--success)' }}>✓ All products are well-stocked!</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <Link to="/products" className="card" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="stat-icon purple"><IoCubeOutline /></div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-base)' }}>Manage Products</div>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Add, edit, or remove</div>
            </div>
          </div>
        </Link>
        <Link to="/customers" className="card" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="stat-icon blue"><IoPeopleOutline /></div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-base)' }}>Manage Customers</div>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>View customer directory</div>
            </div>
          </div>
        </Link>
        <Link to="/orders" className="card" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="stat-icon green"><IoCartOutline /></div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-base)' }}>Create Order</div>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>New sales order</div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
