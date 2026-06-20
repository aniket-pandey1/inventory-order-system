import { IoClose } from 'react-icons/io5';

export default function OrderDetails({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Order #{order.id} Details</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <IoClose size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Order Info */}
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Order ID</span>
              <span className="detail-value">#{order.id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status</span>
              <span className={`badge ${order.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Customer</span>
              <span className="detail-value">{order.customer_name || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                {order.customer_email || 'N/A'}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Date</span>
              <span className="detail-value">
                {new Date(order.created_at).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Total Amount</span>
              <span className="detail-value price-text" style={{ fontSize: 'var(--font-size-xl)' }}>
                ${order.total_amount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Items Table */}
          <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 600, marginBottom: 'var(--space-md)' }}>
            Order Items ({order.items?.length || 0})
          </h3>
          <div className="table-container" style={{ border: '1px solid var(--border-color)' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.product_name || `Product #${item.product_id}`}</td>
                    <td><span className="sku-text">{item.product_sku || '—'}</span></td>
                    <td>${item.unit_price.toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td className="price-text">${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div style={{
            display: 'flex', justifyContent: 'flex-end', alignItems: 'center',
            padding: 'var(--space-md) var(--space-lg)',
            marginTop: 'var(--space-md)',
            background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)',
          }}>
            <span style={{ marginRight: 'var(--space-xl)', fontWeight: 600 }}>Grand Total:</span>
            <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, color: 'var(--success)' }}>
              ${order.total_amount.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
