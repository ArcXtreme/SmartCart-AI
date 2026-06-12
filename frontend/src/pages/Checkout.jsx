import { useEffect, useState } from 'react';
import { createOrder, getReturnRisk, confirmPayment } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { RazorpayModal } from '../components/RazorpayModal.jsx';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function Checkout({ onDone }) {
  const cart = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    shippingAddress: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [risks, setRisks] = useState({});

  // Razorpay payment flow state
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  // Autofill user info if logged in
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: user.name,
        email: user.email,
      }));
    }
  }, [user]);

  // Fetch return risk assessments for each cart item
  useEffect(() => {
    if (cart.items.length > 0) {
      cart.items.forEach(async (item) => {
        try {
          const riskData = await getReturnRisk(item.product.id);
          setRisks((prev) => ({ ...prev, [item.product.id]: riskData }));
        } catch (e) {
          console.error('Failed to get return risk', e);
        }
      });
    }
  }, [cart.items]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  // Phase 1: Create PENDING order
  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const order = await createOrder({
        ...form,
        items: cart.items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });
      setCreatedOrder(order);
      setPayModalOpen(true); // Open payment simulator
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  // Phase 2: Confirm paid status
  async function handlePaymentSuccess(paymentId, orderIdRef) {
    setPayModalOpen(false);
    try {
      const order = await confirmPayment(createdOrder.id, paymentId, orderIdRef);
      cart.clear();
      setMessage(`Payment Success! Order #${order.id} confirmed. Total ${currency.format(order.total)}.`);
      setTimeout(() => {
        onDone();
      }, 2500);
    } catch (err) {
      setError('Payment recorded, but confirmation failed: ' + err.message);
      setSubmitting(false);
    }
  }

  function handlePaymentFailure(reason) {
    setPayModalOpen(false);
    setError(reason || 'Payment failed or cancelled.');
    setSubmitting(false);
  }

  return (
    <section className="checkout-layout">
      <form className="panel form-panel" onSubmit={submit}>
        <h1>Checkout</h1>
        <label>
          Name
          <input required value={form.customerName} onChange={(event) => update('customerName', event.target.value)} />
        </label>
        <label>
          Email
          <input required type="email" value={form.email} onChange={(event) => update('email', event.target.value)} />
        </label>
        <label>
          Phone
          <input required value={form.phone} onChange={(event) => update('phone', event.target.value)} />
        </label>
        <label>
          Shipping address
          <textarea required value={form.shippingAddress} onChange={(event) => update('shippingAddress', event.target.value)} />
        </label>
        
        {error && <div className="alert">{error}</div>}
        {message && <div className="success">{message}</div>}
        
        <button className="primary wide" disabled={submitting || cart.items.length === 0}>
          {submitting ? 'Preparing Checkout...' : 'Place Order & Pay'}
        </button>
      </form>

      <aside className="panel order-panel">
        <h2>Order summary</h2>
        {cart.items.length === 0 ? (
          <p>No items in cart.</p>
        ) : (
          <>
            {cart.items.map((item) => {
              const risk = risks[item.product.id];
              return (
                <div className="checkout-item-block" key={item.product.id}>
                  <div className="summary-line">
                    <span>
                      {item.product.name} x {item.quantity}
                    </span>
                    <strong>{currency.format(item.product.price * item.quantity)}</strong>
                  </div>

                  {/* Return Risk Widget */}
                  {risk && (
                    <div className={`risk-widget risk-${risk.riskLevel.toLowerCase()}`}>
                      <div className="risk-badge">
                        <span>Return Risk:</span>
                        <strong>{risk.riskLevel}</strong>
                      </div>
                      <ul className="risk-reasons">
                        {risk.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="summary-total">
              <span>Total</span>
              <strong>{currency.format(cart.total)}</strong>
            </div>
          </>
        )}
      </aside>

      {/* simulated Razorpay Checkout popup */}
      <RazorpayModal
        open={payModalOpen}
        amount={cart.total}
        email={form.email}
        phone={form.phone}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        onClose={() => handlePaymentFailure('Payment cancelled by user')}
      />
    </section>
  );
}
