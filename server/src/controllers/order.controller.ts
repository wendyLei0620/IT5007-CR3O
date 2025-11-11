import type { Request, Response } from 'express';
import { createOrderFromCart, processPayment, cancelOrder } from '../services/order.service.js';

/**
 * Controller to create order from cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function createOrderController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { address } = req.body;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (!address) {
    return res.status(400).json({ ok: false, error: 'Address is required' });
  }

  const { recipient, phone, country, city, detail, postalCode } = address;

  if (!recipient || !phone || !country || !city || !detail || !postalCode) {
    return res.status(400).json({
      ok: false,
      error: 'Missing required fields (recipient, phone, country, city, detail, postalCode)'
    });
  } 

  try {
    const order = await createOrderFromCart(userId, address);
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
