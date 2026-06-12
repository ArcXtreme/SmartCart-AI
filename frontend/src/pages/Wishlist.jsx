import { useWishlist } from '../context/WishlistContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function Wishlist({ onGoToShop }) {
  const { wishlist, remove } = useWishlist();
  const cart = useCart();

  return (
    <div className="wishlist-page page-grid">
      <div className="wishlist-header">
        <h1>My Wishlist</h1>
        <p>Save items you like for later purchase.</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="empty-state panel">
          <h3>Your wishlist is empty</h3>
          <p>Explore our shop and add items to your wishlist by clicking the heart icon on any product.</p>
          <button className="primary" onClick={onGoToShop}>
            Go Shopping
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {wishlist.map((item) => {
            const p = item.product;
            const soldOut = p.stock <= 0;
            return (
              <article className="product-card" key={item.id}>
                <img src={p.imageUrl} alt={p.name} />
                <div className="product-body">
                  <div className="product-meta">
                    <span>{p.category}</span>
                    <strong>{currency.format(p.price)}</strong>
                  </div>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <div className="product-actions">
                    <button
                      className="text-button danger-text"
                      onClick={() => remove(p.id)}
                      aria-label="Remove from wishlist"
                    >
                      Remove
                    </button>
                    <button
                      disabled={soldOut}
                      onClick={() => {
                        cart.add(p);
                        remove(p.id);
                      }}
                    >
                      {soldOut ? 'Sold out' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
