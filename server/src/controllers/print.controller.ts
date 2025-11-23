import type { RequestHandler } from 'express';
import { Types } from 'mongoose';
import { enqueuePrintFromOrder } from '../services/print.service.js';
import Order from '../models/order.model.js';

export const printOrder: RequestHandler = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ ok: false, message: 'orderId required' });

    const query = Types.ObjectId.isValid(orderId) 
          ? { _id: new Types.ObjectId(orderId) } 
          : { orderNumber: orderId };
    const order = await Order.findOne(query);
    if (!order) return res.status(404).json({ ok: false, message: 'Order not found' });

    const jobIds = await enqueuePrintFromOrder(order._id.toString());

    await Order.findByIdAndUpdate(order._id, { status: 'printing', updatedAt: new Date() });

    return res.status(202).json({
      ok: true,
      orderId: order._id,
      message: `Enqueued ${jobIds.length} print jobs`,
      jobIds
    });
  } catch (error) {
    next(error);
  }
};

