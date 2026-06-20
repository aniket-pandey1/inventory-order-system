import { useState, useEffect } from 'react';
import { IoClose, IoAddOutline, IoTrashOutline } from 'react-icons/io5';
import { orderAPI, customerAPI, productAPI } from '../../services/api';

export default function OrderForm({ onClose, onSubmit, addToast }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([
          customerAPI.getAll(),
          productAPI.getAll(),
        ]);
        setCustomers(custRes.data);
        setProducts(prodRes.data);
      } catch (err) {
        addToast('Failed to load form data', 'error');
      }
    };
    fetchData();
  }, []);

  const addItem = () => {
    setItems([...items, { product_id: '', quantity: 1 }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const getItemSubtotal = (item) => {
    const product = products.find((p) => p.id === Number(item.product_id));
    if (!product) return 0;
    return product.price * Number(item.quantity);
  };

  const getTotal = () => {
    return items.reduce((sum, item) => sum + getItemSubtotal(item), 0);
  };

  const validate = () => {
    const errs = {};
    if (!selectedCustomer) errs.customer = 'Select a customer';
    items.forEach((item, i) => {
      if (!item.product_id) errs[`item_${i}_product`] = 'Select a product';
      if (!item.quantity || Number(item.quantity) < 1) errs[`item_${i}_qty`] = 'Quantity must be ≥ 1';

      // Check stock
      const product = products.find((p) => p.id === Number(item.product_id));
      if (product && Number(item.quantity) > product.quantity_in_stock) {
        errs[`item_${i}_qty`] = `Only ${product.quantity_in_stock} in stock`;
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const payload = {
      customer_id: Number(selectedCustomer),
      items: items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    };

    try {
      await orderAPI.create(payload);
      addToast('Order created successfully!');
      onSubmit();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to create order';
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '620px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create Order</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <IoClose size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Customer Select */}
            <div className="form-group">
              <label className="form-label">Customer *</label>
              <select
                id="order-customer-select"
                className={`form-input form-select ${errors.customer ? 'error' : ''}`}
                value={selectedCustomer}
                onChange={(e) => {
                  setSelectedCustomer(e.target.value);
                  if (errors.customer) setErrors((prev) => ({ ...prev, customer: '' }));
                }}
              >
                <option value="">Select a customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                ))}
              </select>
              {errors.customer && <div className="form-error">{errors.customer}</div>}
              {customers.length === 0 && (
                <div className="form-error" style={{ color: 'var(--warning)' }}>
                  No customers available. Please add a customer first.
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <label className="form-label" style={{ margin: 0 }}>Order Items *</label>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                  <IoAddOutline size={16} /> Add Item
                </button>
              </div>

              {items.map((item, index) => {
                const selectedProduct = products.find((p) => p.id === Number(item.product_id));
                return (
                  <div key={index} className="order-item-row">
                    <div className="form-group" style={{ margin: 0 }}>
                      <select
                        className={`form-input form-select ${errors[`item_${index}_product`] ? 'error' : ''}`}
                        value={item.product_id}
                        onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                      >
                        <option value="">Select product...</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (${p.price.toFixed(2)}) — Stock: {p.quantity_in_stock}
                          </option>
                        ))}
                      </select>
                      {errors[`item_${index}_product`] && (
                        <div className="form-error">{errors[`item_${index}_product`]}</div>
                      )}
                    </div>
                    <div className="form-group" style={{ margin: 0, width: '90px' }}>
                      <input
                        className={`form-input ${errors[`item_${index}_qty`] ? 'error' : ''}`}
                        type="number"
                        min="1"
                        max={selectedProduct?.quantity_in_stock || 999}
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        placeholder="Qty"
                      />
                      {errors[`item_${index}_qty`] && (
                        <div className="form-error">{errors[`item_${index}_qty`]}</div>
                      )}
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--success)', minWidth: '80px', textAlign: 'right', paddingBottom: '4px' }}>
                      ${getItemSubtotal(item).toFixed(2)}
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ color: items.length > 1 ? 'var(--danger)' : 'var(--text-muted)' }}
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                    >
                      <IoTrashOutline size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Total */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: 'var(--space-md) var(--space-lg)',
              background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)',
              marginTop: 'var(--space-md)',
            }}>
              <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Order Total</span>
              <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, color: 'var(--success)' }}>
                ${getTotal().toFixed(2)}
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
