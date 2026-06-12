import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (user) {
      api.getWishlist()
        .then(setWishlist)
        .catch(() => {});
    } else {
      setWishlist([]);
    }
  }, [user]);

  async function add(productId) {
    if (!user) return;
    try {
      const newItem = await api.addToWishlist(productId);
      setWishlist((current) => {
        if (current.some((item) => item.product.id === productId)) {
          return current;
        }
        return [newItem, ...current];
      });
    } catch (e) {
      console.error(e);
    }
  }

  async function remove(productId) {
    if (!user) return;
    try {
      await api.removeFromWishlist(productId);
      setWishlist((current) => current.filter((item) => item.product.id !== productId));
    } catch (e) {
      console.error(e);
    }
  }

  function isWishlisted(productId) {
    return wishlist.some((item) => item.product.id === productId);
  }

  return (
    <WishlistContext.Provider value={{ wishlist, add, remove, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
}
