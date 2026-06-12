import { useEffect, useState } from 'react';
import * as api from '../api/client.js';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function Admin() {
  const [activeSubTab, setActiveSubTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Product Form State
  const [form, setForm] = useState({
    id: null,
    name: '',
    description: '',
    category: '',
    price: '',
    stock: '',
    imageUrl: '',
    featured: false,
  });

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  async function fetchProducts() {
    try {
      const list = await api.listProducts();
      setProducts(list);
    } catch (err) {
      setError('Failed to fetch products: ' + err.message);
    }
  }

  async function fetchOrders() {
    try {
      const list = await api.getAllOrders();
      setOrders(list);
    } catch (err) {
      console.error(err);
    }
  }

  function handleEditClick(product) {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
      featured: product.featured,
    });
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteClick(id) {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setError('');
    setSuccess('');
    try {
      await api.deleteProduct(id);
      setSuccess('Product deleted successfully');
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  function resetForm() {
    setForm({
      id: null,
      name: '',
      description: '',
      category: '',
      price: '',
      stock: '',
      imageUrl: '',
      featured: false,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const payload = {
        name: form.name,
        description: form.description,
        category: form.category,
        price: parseFloat(form.price),
        stock: parseInt(form.stock, 10),
        imageUrl: form.imageUrl || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80',
        featured: form.featured,
      };

      if (form.id) {
        await api.updateProduct(form.id, payload);
        setSuccess('Product updated successfully');
      } else {
        await api.createProduct(payload);
        setSuccess('Product created successfully');
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="sub-tabs">
          <button
            className={activeSubTab === 'products' ? 'tab active' : 'tab'}
            onClick={() => setActiveSubTab('products')}
          >
            Inventory Management
          </button>
          <button
            className={activeSubTab === 'orders' ? 'tab active' : 'tab'}
            onClick={() => setActiveSubTab('orders')}
          >
            Orders Monitor ({orders.length})
          </button>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {success && <div className="success">{success}</div>}

      {activeSubTab === 'products' && (
        <div className="admin-products-layout">
          {/* Product Form */}
          <form className="panel form-panel" onSubmit={handleSubmit}>
            <h2>{form.id ? 'Edit Product' : 'Add New Product'}</h2>
            
            <label>
              Product Name
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Everyday Linen Shirt"
              />
            </label>

            <div className="form-row">
              <label>
                Category
                <input
                  required
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Apparel"
                />
              </label>
              <label>
                Price (USD)
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="49.00"
                />
              </label>
              <label>
                Stock Quantity
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="10"
                />
              </label>
            </div>

            <label>
              Description
              <textarea
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Product description and details..."
              />
            </label>

            <label>
              Image URL
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Feature this product on homepage</span>
            </label>

            <div className="form-actions">
              <button type="submit" className="primary" disabled={loading}>
                {loading ? 'Saving...' : form.id ? 'Update Product' : 'Create Product'}
              </button>
              {form.id && (
                <button type="button" className="text-button" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {/* Products List Table */}
          <div className="panel products-list-panel">
            <h2>Inventory ({products.length} items)</h2>
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="product-cell">
                          <img src={p.imageUrl} alt={p.name} />
                          <div>
                            <strong>{p.name}</strong>
                            {p.featured && <span className="featured-badge">Featured</span>}
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>{currency.format(p.price)}</td>
                      <td className={p.stock === 0 ? 'danger-text' : ''}>{p.stock} left</td>
                      <td>
                        <div className="action-buttons">
                          <button className="text-button" onClick={() => handleEditClick(p)}>Edit</button>
                          <button className="text-button danger-text" onClick={() => handleDeleteClick(p.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'orders' && (
        <div className="panel admin-orders-panel">
          <h2>All Customer Orders ({orders.length})</h2>
          {orders.length === 0 ? (
            <p className="empty-state">No customer orders have been placed yet.</p>
          ) : (
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Shipment</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>#{o.id}</strong></td>
                      <td>{o.customerName}</td>
                      <td>{o.email}</td>
                      <td>{new Date(o.createdAt).toLocaleString()}</td>
                      <td><strong>{currency.format(o.total)}</strong></td>
                      <td>
                        <span className={`status-badge ${o.paymentStatus?.toLowerCase() || 'pending'}`}>
                          {o.paymentStatus || 'PENDING'}
                        </span>
                      </td>
                      <td>
                        <span className="status">{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
