import { useEffect, useState } from 'react';
import { getOrders, createReview } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function Orders() {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Review form state
  const [reviewForm, setReviewForm] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (user) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

  async function loadOrders() {
    setLoading(true);
    setError('');
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function search(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await getOrders(email);
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    try {
      await createReview(reviewForm.productId, {
        rating: parseInt(reviewForm.rating, 10),
        comment: reviewForm.comment,
      });
      setReviewSuccess('Review submitted successfully!');
      setTimeout(() => {
        setReviewForm(null);
        setReviewSuccess('');
      }, 1500);
    } catch (err) {
      setReviewError(err.message);
    }
  }

  return (
    <section className="orders-page">
      {!user ? (
        <form className="panel lookup-panel" onSubmit={search}>
          <h1>Order lookup</h1>
          <p className="subtitle">Sign in to automatically view your order history, or search below by email.</p>
          <div className="inline-form">
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="customer@example.com"
              aria-label="Order email"
            />
            <button className="primary">{loading ? 'Searching...' : 'Search'}</button>
          </div>
          {error && <div className="alert">{error}</div>}
        </form>
      ) : (
        <div className="orders-header">
          <h1>My Order History</h1>
          <p>Displaying orders placed under {user.email}.</p>
          {loading && <div className="loading">Loading your orders...</div>}
          {error && <div className="alert">{error}</div>}
        </div>
      )}

      <div className="order-list">
        {orders.length === 0 && !loading && (
          <p className="empty-state">No orders found.</p>
        )}
        {orders.map((order) => (
          <article className="panel order-card" key={order.id}>
            <div className="order-card-head">
              <div>
                <span>Order #{order.id}</span>
                <strong>{currency.format(order.total)}</strong>
              </div>
              <div className="badge-row">
                <span className={`status-badge ${order.paymentStatus?.toLowerCase() || 'pending'}`}>
                  {order.paymentStatus || 'PENDING'}
                </span>
                <span className="status">{order.status}</span>
              </div>
            </div>
            <p className="order-date">{new Date(order.createdAt).toLocaleString()}</p>
            
            <div className="order-items">
              {order.items.map((item) => (
                <div className="order-item-row" key={`${order.id}-${item.productId}`}>
                  <div className="summary-line">
                    <span>
                      {item.productName} x {item.quantity}
                    </span>
                    <strong>{currency.format(item.lineTotal)}</strong>
                  </div>
                  {user && order.paymentStatus === 'PAID' && (
                    <button
                      type="button"
                      className="text-button review-trigger-btn"
                      onClick={() => setReviewForm({ productId: item.productId, rating: 5, comment: '' })}
                    >
                      Write Review
                    </button>
                  )}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Review Form Modal */}
      {reviewForm && (
        <div className="review-modal-backdrop">
          <div className="review-modal panel">
            <h3>Write a Review</h3>
            {reviewError && <div className="alert">{reviewError}</div>}
            {reviewSuccess && <div className="success">{reviewSuccess}</div>}
            <form onSubmit={handleReviewSubmit}>
              <label>
                Rating
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                >
                  <option value="5">★★★★★ (5)</option>
                  <option value="4">★★★★☆ (4)</option>
                  <option value="3">★★★☆☆ (3)</option>
                  <option value="2">★★☆☆☆ (2)</option>
                  <option value="1">★☆☆☆☆ (1)</option>
                </select>
              </label>
              <label>
                Review Comments
                <textarea
                  required
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share your thoughts about this product..."
                />
              </label>
              <div className="modal-actions">
                <button type="button" className="text-button" onClick={() => setReviewForm(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
