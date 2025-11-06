import type { Request, Response } from 'express';
import { addToCart, getCart, removeFromCart, clearCart } from '../services/cart.service.js';

/**
 * Controller to add merchandise to cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function addToCartController(req: Request, res: Response) {
  const userId = req.user?.id; // get userId from JWT
  const { productId, quantity } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({
       ok: false, error: 'Missing userId or productId' 
      });
  }
  try {
    const cart = await addToCart(userId, productId, quantity || 1);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to add to cart' });
  }
}

/**
 * Controller to get user's cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function getCartController(req: Request, res: Response) {
  const userId = req.user?.id; // get userId from JWT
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

/**
 * Controller to remove merchandise from cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function removeFromCartController(req: Request, res: Response) {
  const userId = req.user?.id;  // get userId from JWT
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

/**
 * Controller to clear user's cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function clearCartController(req: Request, res: Response) {
  const userId = req.user?.id; // get userId from JWT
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