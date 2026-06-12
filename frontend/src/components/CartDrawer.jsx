import { useCart } from '../context/CartContext.jsx';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function CartDrawer({ open, onClose, onCheckout }) {
  const cart = useCart();

  if (!open) {
    return null;
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <h2>Cart</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close cart">
            x
          </button>
        </div>

        {cart.items.length === 0 ? (
          <div className="empty-state">
            <h3>Your cart is empty</h3>
            <p>Add products from the shop to start an order.</p>
          </div>
        ) : (
          <>
            <div className="cart-lines">
              {cart.items.map((item) => (
                <div className="cart-line" key={item.product.id}>
                  <img src={item.product.imageUrl} alt="" />
                  <div>
                    <strong>{item.product.name}</strong>
                    <span>{currency.format(item.product.price)}</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max={item.product.stock}
                    value={item.quantity}
                    onChange={(event) => cart.updateQuantity(item.product.id, Number(event.target.value))}
                    aria-label={`Quantity for ${item.product.name}`}
                  />
                  <button className="text-button" onClick={() => cart.remove(item.product.id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <span>Total</span>
              <strong>{currency.format(cart.total)}</strong>
            </div>
            <button className="primary wide" onClick={onCheckout}>
              Checkout
            </button>
          </>
        )}
      </aside>
    </div>
  );
}
