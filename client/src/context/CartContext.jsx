import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  const persist = (next) => {
    setItems(next);
    localStorage.setItem('cart', JSON.stringify(next));
  };

  const addToCart = (product, quantity = 1) => {
    const existing = items.find((i) => i.product === product._id);
    let next;
    if (existing) {
      next = items.map((i) =>
        i.product === product._id ? { ...i, quantity: i.quantity + quantity } : i
      );
    } else {
      next = [
        ...items,
        {
          product: product._id,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          quantity
        }
      ];
    }
    persist(next);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) return removeFromCart(productId);
    persist(items.map((i) => (i.product === productId ? { ...i, quantity } : i)));
  };

  const removeFromCart = (productId) => {
    persist(items.filter((i) => i.product !== productId));
  };

  const clearCart = () => persist([]);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
