import { useState } from 'react';
import { IoClose } from 'react-icons/io5';
import { productAPI } from '../../services/api';

export default function ProductForm({ product, onClose, onSubmit, addToast }) {
  const isEdit = Boolean(product);

  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    price: product?.price || '',
    quantity_in_stock: product?.quantity_in_stock ?? '',
    description: product?.description || '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Price must be greater than 0';
    if (form.quantity_in_stock === '' || Number(form.quantity_in_stock) < 0) errs.quantity_in_stock = 'Quantity cannot be negative';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const payload = {
      ...form,
      price: parseFloat(form.price),
      quantity_in_stock: parseInt(form.quantity_in_stock, 10),
    };

    try {
      if (isEdit) {
        await productAPI.update(product.id, payload);
        addToast(`Product "${form.name}" updated successfully`);
      } else {
        await productAPI.create(payload);
        addToast(`Product "${form.name}" created successfully`);
      }
      onSubmit();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to save product';
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Product' : 'Add Product'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <IoClose size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="product-name">Product Name *</label>
              <input
                id="product-name"
                className={`form-input ${errors.name ? 'error' : ''}`}
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Wireless Keyboard"
              />
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="product-sku">SKU / Code *</label>
                <input
                  id="product-sku"
                  className={`form-input ${errors.sku ? 'error' : ''}`}
                  type="text"
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="e.g. KB-WL-001"
                />
                {errors.sku && <div className="form-error">{errors.sku}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="product-price">Price ($) *</label>
                <input
                  id="product-price"
                  className={`form-input ${errors.price ? 'error' : ''}`}
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                />
                {errors.price && <div className="form-error">{errors.price}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="product-qty">Quantity in Stock *</label>
              <input
                id="product-qty"
                className={`form-input ${errors.quantity_in_stock ? 'error' : ''}`}
                type="number"
                name="quantity_in_stock"
                value={form.quantity_in_stock}
                onChange={handleChange}
                placeholder="0"
                min="0"
              />
              {errors.quantity_in_stock && <div className="form-error">{errors.quantity_in_stock}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="product-desc">Description</label>
              <input
                id="product-desc"
                className="form-input"
                type="text"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Optional product description"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
