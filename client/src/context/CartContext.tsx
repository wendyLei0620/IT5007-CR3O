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
  // 后端文件字段
  name?: string; // 上传后的 STL 文件名
  gcodeLocalName?: string; // Gcode 文件名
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

// 从文件名中提取标题，限制10个字符
export const extractTitleFromFilename = (filename: string, maxChars: number = 10): string => {
  if (!filename) return '3D Print';
  
  // 移除扩展名（.stl）
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
  
  // 如果字符数超过限制，截断并添加省略号
  if (nameWithoutExt.length > maxChars) {
    return nameWithoutExt.substring(0, maxChars) + '...';
  }
  
  return nameWithoutExt;
};
// 从后端返回的购物车项转换为前端 CartProduct 格式
export const convertBackendCartItem = (backendItem: any): CartProduct => {
  const product = backendItem.product || {};
  
  // 优先使用 gcodeLocalName（用户上传的原始文件名），否则使用 product.name
  // gcodeLocalName 是用户实际上传的文件，最能代表用户的意图
  const sourceFileName = product.gcodeLocalName || product.name || '3D Print';
  
  // 从文件名中提取标题（限制 10 个字符）
  const limitedName = extractTitleFromFilename(sourceFileName);
  
  return {
    id: product._id || backendItem._id || Date.now().toString(),
    title: limitedName,
    price: product.price || 0,
    qty: backendItem.quantity || 1,
    thumbnail: product.imageUrl,
    material: product.material,
    color: product.color,
    gcodeLocalName: product.gcodeLocalName,
    name: product.name,
  };
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartProduct[]>([]);

  // 从后端获取购物车
  const fetchCartFromBackend = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setItems([]);
        return;
      }

      const response = await fetch('/api/cart/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.ok && data.data && data.data.items) {
        const convertedItems = data.data.items.map(convertBackendCartItem);
        setItems(convertedItems);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
      setItems([]);
    }
  };

  // 初始化时从后端加载购物车
  useEffect(() => {
    fetchCartFromBackend();
  }, []);

  // 注意：ModelOrderPage.tsx 会直接调用 POST /api/cart/add，
  // 这里的 addItem 主要用于本地状态更新
  const addItem = (p: Omit<CartProduct, 'qty'>, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((x) => x.id === p.id);
      if (found) {
        return prev.map((x) => x.id === p.id ? { ...x, qty: x.qty + qty } : x);
      }
      return [...prev, { ...p, qty }];
    });
  };

  // 从购物车删除商品并调用后端 API
  const removeItem = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/cart/remove', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: id }),
      });

      if (response.ok) {
        setItems((prev) => prev.filter((x) => x.id !== id));
      }
    } catch (err) {
      console.error('Error removing item:', err);
    }
  };
  
  // 更新购物车数量
  const updateQty = (id: string, qty: number) => {
    const newQty = Math.max(1, qty);
    setItems((prev) => prev.map((x) => x.id === id ? { ...x, qty: newQty } : x));
  };
  
  // 清空购物车
  const clear = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setItems([]);
        return;
      }

      const response = await fetch('/api/cart/clear', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setItems([]);
      }
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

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
