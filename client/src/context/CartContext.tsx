import React, { createContext, useContext, useEffect, useState } from 'react';

export type CartProduct = {
  id: string;
  title: string;
  price: number;
  qty: number;
  thumbnail?: string;
  // 3D 模型相关字段
  modelFile?: File;
  modelBase64?: string; // 模型文件的 Base64 编码（用于持久化）
  material?: string;
  color?: string;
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
  // 设置为 true 时使用测试数据，false 时从 localStorage 读取
  const USE_TEST_DATA = true;

  const [items, setItems] = useState<CartProduct[]>(() => {
    if (USE_TEST_DATA) {
      // 清除旧的 localStorage 数据
      try {
        localStorage.removeItem('cr3o_cart');
      } catch {}
      
      // 测试数据 - 模拟后端返回的商品
      return [
        {
          id: 'prod-001',
          title: 'Mechanical Robot Arm',
          price: 89.99,
          qty: 1,
          thumbnail: 'https://picsum.photos/seed/robot1/200/200',
        },
        {
          id: 'prod-002',
          title: 'Fantasy Dragon Figure',
          price: 45.50,
          qty: 2,
          thumbnail: 'https://picsum.photos/seed/dragon1/200/200',
        },
        {
          id: 'prod-003',
          title: 'Modern Architecture Building',
          price: 124.99,
          qty: 1,
          thumbnail: 'https://picsum.photos/seed/building1/200/200',
        },
        {
          id: 'prod-004',
          title: 'Chess Piece Set',
          price: 34.75,
          qty: 1,
          thumbnail: 'https://picsum.photos/seed/chess/200/200',
        },
      ];
    }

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
