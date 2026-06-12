import { useEffect, useMemo, useState } from 'react';
import { listProducts } from '../api/client.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';

export function Storefront({ onCheckout }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const cart = useCart();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      setError('');
      listProducts(search)
        .then(setProducts)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timeout);
  }, [search]);

  const featured = useMemo(() => products.filter((product) => product.featured), [products]);

  return (
    <section className="page-grid">
      <div className="hero-panel">
        <div>
          <span className="eyebrow">Curated essentials</span>
          <h1>Shop practical goods with real-time stock and checkout.</h1>
          <p>
            Browse seeded inventory, add items to cart, and place an order through the Spring Boot API.
          </p>
        </div>
        <button className="primary" disabled={cart.items.length === 0} onClick={onCheckout}>
          Checkout {cart.count > 0 ? `(${cart.count})` : ''}
        </button>
      </div>

      <div className="toolbar">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products or categories"
          aria-label="Search products"
        />
        <span>{products.length} products</span>
      </div>

      {error && <div className="alert">{error}</div>}
      {loading && <div className="loading">Loading products...</div>}

      {!loading && featured.length > 0 && (
        <section className="section-block">
          <h2>Featured</h2>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {!loading && (
        <section className="section-block">
          <h2>All products</h2>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
