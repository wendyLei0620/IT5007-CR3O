import type { RequestHandler } from 'express';
import { enqueuePrintFromOrder } from '../services/print.service.js';
import Order from '../models/order.model.js';

export const printOrder: RequestHandler = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ ok: false, message: 'orderId required' });

    const jobIds = await enqueuePrintFromOrder(orderId);

    await Order.findByIdAndUpdate(orderId, { status: 'printing', updatedAt: new Date() });

    return res.status(202).json({
      ok: true,
      orderId,
      message: `Enqueued ${jobIds.length} print jobs`,
      jobIds
    });
  } catch (error) {
    next(error);
  }
};

