import React, { createContext, useContext, useEffect, useState } from 'react';

export type CartProduct = {
  id: string;
  title: string;
  price: number;
  qty: number;
  thumbnail?: string;
};

type CartContextValue = {
  items: CartProduct[];
  addItem: (p: Omit<CartProduct, 'qty'>, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  subtotal: () => number;
  count: () => number;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartProduct[]>(() => {
    try {
      const raw = localStorage.getItem('cr3o_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem('cr3o_cart', JSON.stringify(items)); } catch {}
  }, [items]);

  const addItem = (p: Omit<CartProduct, 'qty'>, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((x) => x.id === p.id);
      if (found) {
        return prev.map((x) => x.id === p.id ? { ...x, qty: x.qty + qty } : x);
      }
      return [...prev, { ...p, qty }];
    });
  };

  const removeItem = (id: string) => setItems((prev) => prev.filter((x) => x.id !== id));
  const updateQty = (id: string, qty: number) => setItems((prev) => prev.map((x) => x.id === id ? { ...x, qty: Math.max(1, qty) } : x));
  const clear = () => setItems([]);
  const subtotal = () => items.reduce((s, it) => s + it.price * it.qty, 0);
  const count = () => items.reduce((c, it) => c + it.qty, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clear, subtotal, count }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
