import { useState, useEffect } from 'react';
import { IoAddOutline, IoCreateOutline, IoTrashOutline, IoSearchOutline } from 'react-icons/io5';
import { productAPI } from '../../services/api';
import ProductForm from './ProductForm';

export default function ProductList({ addToast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getAll();
      setProducts(res.data);
    } catch (err) {
      addToast('Failed to fetch products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await productAPI.delete(product.id);
      addToast(`Product "${product.name}" deleted`);
      fetchProducts();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to delete product';
      addToast(msg, 'error');
    }
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    setEditProduct(null);
    fetchProducts();
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your product inventory</p>
        </div>
        <button id="add-product-btn" className="btn btn-primary" onClick={() => { setEditProduct(null); setShowForm(true); }}>
          <IoAddOutline size={18} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 'var(--space-lg)' }}>
        <IoSearchOutline className="search-icon" />
        <input
          id="product-search"
          type="text"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredProducts.length > 0 ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td style={{ fontWeight: 500 }}>{product.name}</td>
                  <td><span className="sku-text">{product.sku}</span></td>
                  <td className="price-text">${product.price.toFixed(2)}</td>
                  <td>
                    <span className={product.quantity_in_stock < 10 ? 'stock-low' : 'stock-ok'}>
                      {product.quantity_in_stock}
                    </span>
                    {product.quantity_in_stock === 0 && (
                      <span className="badge badge-danger" style={{ marginLeft: '0.5rem' }}>Out</span>
                    )}
                    {product.quantity_in_stock > 0 && product.quantity_in_stock < 10 && (
                      <span className="badge badge-warning" style={{ marginLeft: '0.5rem' }}>Low</span>
                    )}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="btn btn-ghost btn-icon"
                        title="Edit"
                        onClick={() => { setEditProduct(product); setShowForm(true); }}
                      >
                        <IoCreateOutline size={18} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        title="Delete"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => handleDelete(product)}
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
            <div className="empty-state-icon">📦</div>
            <div className="empty-state-title">No products found</div>
            <div className="empty-state-text">
              {search ? 'Try a different search term' : 'Add your first product to get started'}
            </div>
            {!search && (
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                <IoAddOutline size={18} /> Add Product
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <ProductForm
          product={editProduct}
          onClose={() => { setShowForm(false); setEditProduct(null); }}
          onSubmit={handleFormSubmit}
          addToast={addToast}
        />
      )}
    </div>
  );
}
