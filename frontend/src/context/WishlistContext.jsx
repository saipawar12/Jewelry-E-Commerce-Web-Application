// context/WishlistContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getWishlist, addToWishlist, removeFromWishlist, moveWishlistItemToCart } from '../api/index.js';
import { useAuth } from './AuthContext.jsx';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);   // array of WishlistItem objects {id, product, added_at}
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(() => {
    if (!user) { setWishlist([]); return; }
    setLoading(true);
    getWishlist()
      .then((r) => setWishlist(r.data || []))
      .catch(() => setWishlist([]))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const addItem = async (product_id) => {
    try {
      await addToWishlist(product_id);
      fetchWishlist();
    } catch { /* silently handle */ }
  };

  const removeItem = async (product_id) => {
    try {
      await removeFromWishlist(product_id);
      setWishlist((prev) => prev.filter((i) => i.product.id !== product_id));
    } catch { /* silently handle */ }
  };

  /**
   * Moves item from wishlist to local cart.
   * Returns the product object on success so the caller can addToCart().
   */
  const moveToCart = async (product_id) => {
    const res = await moveWishlistItemToCart(product_id);
    setWishlist((prev) => prev.filter((i) => i.product.id !== product_id));
    return res.data.product;
  };

  const isInWishlist = (product_id) => wishlist.some((i) => i.product.id === product_id);

  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, loading, addItem, removeItem, moveToCart, isInWishlist, wishlistCount }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
