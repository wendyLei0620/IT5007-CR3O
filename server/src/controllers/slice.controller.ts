import type { RequestHandler } from 'express';
import { enqueueSlicing } from '../services/slice.service.js';

export const sliceModel: RequestHandler = async (req, res, next) => {
  try {
    const { filename } = req.body;
    if (!filename) return res.status(400).json({ ok: false, message: 'Filename is required' });

    const job = await enqueueSlicing(filename);
    return res.status(202).json({ ok: true, message: 'Slicing enqueued', jobId: job.id ?? job });
  } catch (err) {
    return next(err);
  }
};