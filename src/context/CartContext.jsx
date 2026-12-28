import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'imstech_cart_v1';
const WISHLIST_KEY = 'imstech_wishlist_v1';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readJSON(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => readJSON(WISHLIST_KEY, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  function showToast(message, type = 'success') {
    setToast({ message, type, id: Date.now() });
    window.clearTimeout(window.__imstechToastTimer);
    window.__imstechToastTimer = window.setTimeout(() => setToast(null), 3200);
  }

  function addToCart(product, qty = 1) {
    if (!product) return;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku || '',
          name: product.name,
          brand: product.brand || '',
          priceUgx: Number(product.priceUgx || 0),
          image: product.images?.[0] || '',
          qty
        }
      ];
    });
    showToast(`Added "${product.name}" to cart`);
  }

  function updateQty(productId, qty) {
    const nextQty = Number(qty);
    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, qty: nextQty } : i)));
  }

  function removeFromCart(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  function toggleWishlist(productId) {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return next;
    });
  }

  function isWishlisted(productId) {
    return wishlist.includes(productId);
  }

  const cartCount = useMemo(() => items.reduce((sum, i) => sum + Number(i.qty || 0), 0), [items]);
  const subtotalUgx = useMemo(
    () => items.reduce((sum, i) => sum + Number(i.priceUgx || 0) * Number(i.qty || 0), 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        cartCount,
        subtotalUgx,
        drawerOpen,
        setDrawerOpen,
        toast,
        showToast,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
