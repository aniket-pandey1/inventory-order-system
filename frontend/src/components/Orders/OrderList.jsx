import { useState, useEffect } from 'react';
import {
  IoAddOutline,
  IoEyeOutline,
  IoTrashOutline,
  IoSearchOutline,
} from 'react-icons/io5';
import { orderAPI } from '../../services/api';
import OrderForm from './OrderForm';
import OrderDetails from './OrderDetails';

export default function OrderList({ addToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getAll();
      setOrders(res.data);
    } catch (err) {
      addToast('Failed to fetch orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Cancel order #${order.id}? This will restore stock.`)) return;
    try {
      await orderAPI.delete(order.id);
      addToast(`Order #${order.id} cancelled`);
      fetchOrders();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to cancel order';
      addToast(msg, 'error');
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const res = await orderAPI.getById(orderId);
      setViewOrder(res.data);
    } catch (err) {
      addToast('Failed to load order details', 'error');
    }
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    fetchOrders();
  };

  const filteredOrders = orders.filter((o) =>
    (o.customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
    String(o.id).includes(search)
  );

  const getStatusBadge = (status) => {
    const map = {
      confirmed: 'badge-success',
      pending: 'badge-warning',
      cancelled: 'badge-danger',
    };
    return map[status] || 'badge-info';
  };

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Track and manage customer orders</p>
        </div>
        <button id="create-order-btn" className="btn btn-primary" onClick={() => setShowForm(true)}>
          <IoAddOutline size={18} /> Create Order
        </button>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 'var(--space-lg)' }}>
        <IoSearchOutline className="search-icon" />
        <input
          id="order-search"
          type="text"
          placeholder="Search by order # or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredOrders.length > 0 ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="sku-text">#{order.id}</span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{order.customer_name || `Customer #${order.customer_id}`}</td>
                  <td className="price-text">${order.total_amount.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="btn btn-ghost btn-icon"
                        title="View Details"
                        onClick={() => handleViewDetails(order.id)}
                      >
                        <IoEyeOutline size={18} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        title="Cancel Order"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => handleDelete(order)}
                      >
                        <IoTrashOutline size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <div className="empty-state-title">No orders found</div>
            <div className="empty-state-text">
              {search ? 'Try a different search term' : 'Create your first order to get started'}
            </div>
            {!search && (
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                <IoAddOutline size={18} /> Create Order
              </button>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <OrderForm
          onClose={() => setShowForm(false)}
          onSubmit={handleFormSubmit}
          addToast={addToast}
        />
      )}

      {viewOrder && (
        <OrderDetails
          order={viewOrder}
          onClose={() => setViewOrder(null)}
        />
      )}
    </div>
  );
}
