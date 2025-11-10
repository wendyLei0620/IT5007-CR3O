import type { RequestHandler } from 'express';
import { enqueueSlicing } from '../services/slice.service.js';
import { Queue } from 'bullmq';

const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
function parseRedis(urlStr: string) {
  try { const u = new URL(urlStr); return { host: u.hostname, port: Number(u.port || 6379) }; } catch { return { host: 'redis', port: 6379 }; }
}
const redisConn = parseRedis(REDIS_URL);
const sliceQueue = new Queue('slice-jobs', { connection: redisConn });

export const sliceModel: RequestHandler = async (req, res, next) => {
  try {
    const { filename } = req.body;
    if (!filename) return res.status(400).json({ ok: false, message: 'Filename is required' });

    const job = await enqueueSlicing(filename);
    const jobId = job?.id ?? job ?? null;
    return res.status(202).json({ ok: true, message: 'Slicing enqueued', jobId});
  } catch (err) {
    return next(err);
  }
};


export const sliceStatus: RequestHandler = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    if (!jobId) return res.status(400).json({ ok: false, message: 'jobId required' });

    const job = await sliceQueue.getJob(jobId);
    if (!job) return res.status(404).json({ ok: false, message: 'Job not found' });

    const state = await job.getState();
    const result = (job.returnvalue ?? null) as null | { gcodePath?: string; price?: number };

    return res.status(200).json({ ok: true, jobId, state, result });
  } catch (err) {
    return next(err);
  }
};