import type { Request, Response } from 'express';
import { addToCart, getCart, removeFromCart, clearCart, toggleSelectProduct } from '../services/cart.service.js';
import { createProduct } from '../services/product.service.js';
import { Color } from '../models/product.model.js';

/**
 * Controller to add merchandise to cart
 * Creates the product when adding to cart (lazy creation)
 * @param req - Express request object with productData in body
 * @param res - Express response object
 * @returns 
 */
export async function addToCartController(req: Request, res: Response) {
  const userId = req.user?.id; // get userId from JWT
  const { name, material, color, quantity } = req.body;
  
  if (!userId || !name || !material || !color) {
    return res.status(400).json({
       ok: false, error: 'Missing userId or required product fields (name, material, color)' 
      });
  }

  // Validate color enum
  if (!Object.values(Color).includes(color)) {
    return res.status(400).json({
      ok: false, error: `Invalid color. Allowed values: ${Object.values(Color).join(', ')}`
    });
  }
  
  try {
    // Create product first
    const productId = await createProduct(userId, {
      name,
      material,
      color
    });
    
    // Then add to cart
    const cart = await addToCart(userId, productId, quantity || 1);
    res.json({ ok: true, data: cart });
  } catch (err) {
    console.error('Error adding to cart:', err);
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

/**
 * Controller to toggle selected status of a product in cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function toggleSelectProductController(req: Request, res: Response) {
  const userId = req.user?.id;  // get userId from JWT
  const { productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ ok: false, error: 'Missing userId or productId' });
  }
  try {
    const cart = await toggleSelectProduct(userId, productId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to toggle product selection' });
  }
}