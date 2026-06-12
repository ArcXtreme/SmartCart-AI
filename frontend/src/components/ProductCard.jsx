import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function ProductCard({ product }) {
  const cart = useCart();
  const { user } = useAuth();
  const wishlist = useWishlist();
  const soldOut = product.stock <= 0;
  const isWish = wishlist.isWishlisted(product.id);

  function toggleWishlist() {
    if (isWish) {
      wishlist.remove(product.id);
    } else {
      wishlist.add(product.id);
    }
  }

  return (
    <article className="product-card">
      <div className="product-image-wrapper">
        <img src={product.imageUrl} alt={product.name} />
        {user && (
          <button
            type="button"
            className={isWish ? 'wishlist-toggle active' : 'wishlist-toggle'}
            onClick={toggleWishlist}
            aria-label={isWish ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            ♥
          </button>
        )}
      </div>
      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <strong>{currency.format(product.price)}</strong>
        </div>
        <h3>{product.name}</h3>

        <div className="rating-row">
          {product.reviewCount > 0 ? (
            <>
              <span className="stars">★ {product.averageRating.toFixed(1)}</span>
              <span className="review-count">({product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'})</span>
            </>
          ) : (
            <span className="no-rating">No reviews yet</span>
          )}
        </div>

        <p>{product.description}</p>
        <div className="product-actions">
          <span className={soldOut ? 'stock danger' : 'stock'}>{soldOut ? 'Sold out' : `${product.stock} left`}</span>
          <button disabled={soldOut} onClick={() => cart.add(product)}>
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
