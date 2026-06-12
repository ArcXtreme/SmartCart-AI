import { useState } from 'react';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Checkout } from './pages/Checkout.jsx';
import { Orders } from './pages/Orders.jsx';
import { Storefront } from './pages/Storefront.jsx';
import { Wishlist } from './pages/Wishlist.jsx';
import { Admin } from './pages/Admin.jsx';
import { Auth } from './pages/Auth.jsx';
import { useCart } from './context/CartContext.jsx';
import { useAuth } from './context/AuthContext.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('shop');
  const [cartOpen, setCartOpen] = useState(false);
  const cart = useCart();
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setActiveTab('shop')}>
          SmartCart AI
        </button>
        <nav className="tabs" aria-label="Primary">
          <button
            className={activeTab === 'shop' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('shop')}
          >
            Shop
          </button>
          <button
            className={activeTab === 'checkout' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('checkout')}
          >
            Checkout
          </button>
          <button
            className={activeTab === 'orders' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
          {user && (
            <button
              className={activeTab === 'wishlist' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('wishlist')}
            >
              Wishlist
            </button>
          )}
          {isAdmin && (
            <button
              className={activeTab === 'admin' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('admin')}
            >
              Admin
            </button>
          )}
        </nav>
        <div className="header-actions">
          {user ? (
            <div className="user-profile-menu">
              <span className="user-greeting">Hi, {user.name}</span>
              <button className="text-button" onClick={() => { logout(); setActiveTab('shop'); }}>
                Sign Out
              </button>
            </div>
          ) : (
            <button
              className={activeTab === 'auth' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('auth')}
            >
              Sign In
            </button>
          )}
          <button className="cart-button" onClick={() => setCartOpen(true)}>
            <span>Cart</span>
            <strong>{cart.count}</strong>
          </button>
        </div>
      </header>

      <main>
        {activeTab === 'shop' && <Storefront onCheckout={() => setActiveTab('checkout')} />}
        {activeTab === 'checkout' && <Checkout onDone={() => setActiveTab('orders')} />}
        {activeTab === 'orders' && <Orders />}
        {activeTab === 'wishlist' && <Wishlist onGoToShop={() => setActiveTab('shop')} />}
        {activeTab === 'admin' && <Admin />}
        {activeTab === 'auth' && <Auth onAuthSuccess={() => setActiveTab('shop')} />}
      </main>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setActiveTab('checkout');
        }}
      />
    </div>
  );
}
