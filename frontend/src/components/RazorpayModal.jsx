import { useState } from 'react';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function RazorpayModal({ open, amount, email, phone, onSuccess, onFailure, onClose }) {
  const [activeMethod, setActiveMethod] = useState('card');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upi, setUpi] = useState('');

  if (!open) return null;

  function handleCardChange(field, val) {
    setCard((c) => ({ ...c, [field]: val }));
  }

  function handlePaySuccess() {
    // Generate mock transaction credentials
    const payId = 'pay_' + Math.random().toString(36).substring(2, 16).toUpperCase();
    const orderIdRef = 'order_' + Math.random().toString(36).substring(2, 16).toUpperCase();
    onSuccess(payId, orderIdRef);
  }

  function handlePayFailure() {
    onFailure('Payment failed. Simulated user cancellation.');
  }

  return (
    <div className="razorpay-backdrop">
      <div className="razorpay-modal">
        {/* Modal Header */}
        <header className="razorpay-header">
          <div className="razorpay-brand">
            <span className="logo-icon">⚡</span>
            <div>
              <h3>Razorpay Checkout</h3>
              <span className="test-badge">TEST MODE</span>
            </div>
          </div>
          <div className="razorpay-amount">
            <span>Amount to Pay</span>
            <strong>{currency.format(amount)}</strong>
          </div>
        </header>

        {/* Modal Body */}
        <div className="razorpay-body">
          {/* Sidebar Methods */}
          <aside className="razorpay-sidebar">
            <button
              type="button"
              className={activeMethod === 'card' ? 'method-btn active' : 'method-btn'}
              onClick={() => setActiveMethod('card')}
            >
              💳 Cards
            </button>
            <button
              type="button"
              className={activeMethod === 'upi' ? 'method-btn active' : 'method-btn'}
              onClick={() => setActiveMethod('upi')}
            >
              📱 UPI / QR
            </button>
            <button
              type="button"
              className={activeMethod === 'netbanking' ? 'method-btn active' : 'method-btn'}
              onClick={() => setActiveMethod('netbanking')}
            >
              🏛 Netbanking
            </button>
          </aside>

          {/* Main Method Panel */}
          <main className="razorpay-panel">
            {activeMethod === 'card' && (
              <div className="card-payment-form">
                <h4>Card Details</h4>
                <div className="input-group">
                  <input
                    type="text"
                    maxLength="19"
                    placeholder="Card Number (4111 1111 1111 1111)"
                    value={card.number}
                    onChange={(e) => handleCardChange('number', e.target.value)}
                  />
                </div>
                <div className="input-row">
                  <input
                    type="text"
                    maxLength="5"
                    placeholder="Expiry (MM/YY)"
                    value={card.expiry}
                    onChange={(e) => handleCardChange('expiry', e.target.value)}
                  />
                  <input
                    type="password"
                    maxLength="3"
                    placeholder="CVV"
                    value={card.cvv}
                    onChange={(e) => handleCardChange('cvv', e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Cardholder Name"
                    value={card.name}
                    onChange={(e) => handleCardChange('name', e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeMethod === 'upi' && (
              <div className="upi-payment-form">
                <h4>UPI ID</h4>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="username@upi"
                    value={upi}
                    onChange={(e) => setUpi(e.target.value)}
                  />
                </div>
                <p className="hint-text">A payment request will be sent to your UPI app.</p>
              </div>
            )}

            {activeMethod === 'netbanking' && (
              <div className="netbanking-selector">
                <h4>Popular Banks</h4>
                <div className="banks-grid">
                  <button type="button" className="bank-logo-btn">SBI</button>
                  <button type="button" className="bank-logo-btn">HDFC</button>
                  <button type="button" className="bank-logo-btn">ICICI</button>
                  <button type="button" className="bank-logo-btn">AXIS</button>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Modal Footer Actions */}
        <footer className="razorpay-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <div className="simulator-actions">
            <button type="button" className="btn-danger" onClick={handlePayFailure}>
              Simulate Fail
            </button>
            <button type="button" className="btn-primary" onClick={handlePaySuccess}>
              Simulate Pay
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
