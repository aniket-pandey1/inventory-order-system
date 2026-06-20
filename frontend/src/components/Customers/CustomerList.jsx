import { useState, useEffect } from 'react';
import { IoAddOutline, IoTrashOutline, IoSearchOutline, IoMailOutline, IoCallOutline } from 'react-icons/io5';
import { customerAPI } from '../../services/api';
import CustomerForm from './CustomerForm';

export default function CustomerList({ addToast }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await customerAPI.getAll();
      setCustomers(res.data);
    } catch (err) {
      addToast('Failed to fetch customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (customer) => {
    if (!window.confirm(`Delete customer "${customer.full_name}"?`)) return;
    try {
      await customerAPI.delete(customer.id);
      addToast(`Customer "${customer.full_name}" deleted`);
      fetchCustomers();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to delete customer';
      addToast(msg, 'error');
    }
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    fetchCustomers();
  };

  const filteredCustomers = customers.filter((c) =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">Manage your customer directory</p>
        </div>
        <button id="add-customer-btn" className="btn btn-primary" onClick={() => setShowForm(true)}>
          <IoAddOutline size={18} /> Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 'var(--space-lg)' }}>
        <IoSearchOutline className="search-icon" />
        <input
          id="customer-search"
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredCustomers.length > 0 ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: 500 }}>{customer.full_name}</td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                      <IoMailOutline size={14} /> {customer.email}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                      <IoCallOutline size={14} /> {customer.phone}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-icon"
                      title="Delete"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => handleDelete(customer)}
                    >
                      <IoTrashOutline size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No customers found</div>
            <div className="empty-state-text">
              {search ? 'Try a different search term' : 'Add your first customer to get started'}
            </div>
            {!search && (
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                <IoAddOutline size={18} /> Add Customer
              </button>
            )}
          </div>
        </div>
      )}

      {showForm && (
        <CustomerForm
          onClose={() => setShowForm(false)}
          onSubmit={handleFormSubmit}
          addToast={addToast}
        />
      )}
    </div>
  );
}
