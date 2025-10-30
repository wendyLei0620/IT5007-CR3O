import type { Request, Response } from 'express';
import { addToCart, getCart, removeFromCart, clearCart } from '../services/cart.service.js';

// 添加商品到购物车
export async function addToCartController(req: Request, res: Response) {
  const userId = req.body.userId; // 根据你的鉴权逻辑调整
  const { productId, quantity } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ ok: false, error: 'Missing userId or productId' });
  }
  try {
    const cart = await addToCart(userId, productId, quantity || 1);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to add to cart' });
  }
}

// 获取购物车
export async function getCartController(req: Request, res: Response) {
  const userId = req.body.userId;
  if (!userId) {
    return res.status(400).json({ ok: false, error: 'Missing userId' });
  }
  try {
    const cart = await getCart(userId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to get cart' });
  }
}

// 移除购物车中的商品
export async function removeFromCartController(req: Request, res: Response) {
  const userId = req.body.userId;
  const { productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ ok: false, error: 'Missing userId or productId' });
  }
  try {
    const cart = await removeFromCart(userId, productId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to remove from cart' });
  }
}

// 清空购物车
export async function clearCartController(req: Request, res: Response) {
  const userId = req.body.userId;
  if (!userId) {
    return res.status(400).json({ ok: false, error: 'Missing userId' });
  }
  try {
    const cart = await clearCart(userId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to clear cart' });
  }
}