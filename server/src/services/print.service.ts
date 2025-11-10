import { Queue } from 'bullmq';
import { getOrderById } from './order.service.js';
import Order from '../models/order.model.js';

function parseRedisUrl(url?: string) {
  try {
    if (!url) return { host: 'redis', port: 6379 };
    const u = new URL(url);
    return { host: u.hostname, port: Number(u.port || 6379) };
  } catch {
    return { host: 'redis', port: 6379 };
  }
}

const redisCfg = parseRedisUrl(process.env.REDIS_URL || process.env.REDIS || undefined);
const printQueue = new Queue('print-jobs', { connection: { host: redisCfg.host, port: redisCfg.port } });

export async function enqueuePrint(data: { filename: string; octoUrl?: string; apiKey?: string; orderId?: string; }) {
  if (!data?.filename) throw new Error('filename required for print job');
  const job = await printQueue.add('print', data, { attempts: 3, removeOnComplete: 1000, removeOnFail: 1000 });
  return job;
}

export async function enqueuePrintFromOrder(orderId: string) {
  const order = await Order.findById(orderId).populate('products.product').lean();
  if (!order) throw new Error('Order not found');
  
  const octoUrl = process.env.OCTOPRINT_URL;
  const apiKey = process.env.OCTOPRINT_API_KEY;

  if (!octoUrl || !apiKey) throw new Error('OctoPrint configuration missing');

  const jobIds: string[] = [];
  const products = order.products ?? [];

  for (const productItem of products) {
    const product = productItem.product as any;
    const quantity = productItem.quantity || 1;
    const gcodeLocalName = product?.gcodeLocalName;

    if (!gcodeLocalName) {
      console.warn(`Product ${product?._id} in order ${orderId} has no gcodeLocalName, skipping print job`);
      continue;
    }

    for (let i = 0; i < quantity; i++) {
      const job = await enqueuePrint({ filename: gcodeLocalName, octoUrl, apiKey, orderId });
      jobIds.push(String(job.id));
    }
  }

  return jobIds;
}