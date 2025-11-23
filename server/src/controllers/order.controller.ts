import type { Request, Response } from 'express';
import { createOrderFromCart, processPayment, cancelOrder } from '../services/order.service.js';
import User from '../models/user.models.js';

/**
 * Controller to create order from cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function createOrderController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { addressId } = req.body;  // ← 改为接收 addressId

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (!addressId) {
    return res.status(400).json({ ok: false, error: 'Address ID is required' });
  }

  try {
    // 查找用户和地址
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }

    // 在 User.addresses 中查找该地址
    const address = user.addresses?.find(
      (addr: any) => addr._id?.toString() === addressId
    );
    if (!address) {
      return res.status(404).json({ ok: false, error: 'Address not found' });
    }

    // 传 addressId 给 service
    const order = await createOrderFromCart(userId, addressId);
    res.status(201).json({ ok: true, data: order });
  } catch (err: any) {
    console.error('Error creating order:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to create order' });
  }
}

/**
 * Controller to process payment for order
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function processPaymentController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { orderId, paymentMethodId } = req.body;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (!orderId || !paymentMethodId) {
    return res.status(400).json({ ok: false, error: 'Missing orderId or paymentMethodId' });
  }

  try {
    const paymentIntent = await processPayment(orderId, paymentMethodId);
    res.json({ ok: true, data: paymentIntent });
  } catch (err: any) {
    console.error('Error processing payment:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to process payment' });
  }
}

/**
 * Controller to cancel order
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function cancelOrderController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { orderId } = req.body;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (!orderId) {
    return res.status(400).json({ ok: false, error: 'Missing orderId' });
  }

  try {
    const order = await cancelOrder(orderId, userId);
    res.json({ ok: true, data: order, message: 'Order cancelled successfully' });
  } catch (err: any) {
    console.error('Error cancelling order:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to cancel order' });
  }
}
