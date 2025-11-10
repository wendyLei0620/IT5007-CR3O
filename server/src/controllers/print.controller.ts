import type { RequestHandler } from 'express';
import { enqueuePrint } from '../services/print.service.js';

export const printModel: RequestHandler = async (req, res, next) => {
  try {
    const { filename, octoUrl: bodyOctoUrl, apiKey: bodyApiKey } = req.body;
    if (!filename) return res.status(400).json({ ok: false, message: 'filename required' });
    // 优先使用请求体传来的 octoUrl/apiKey，否则从环境变量读取
    const octoUrl = bodyOctoUrl || process.env.OCTOPRINT_URL || null;
    const apiKey = bodyApiKey || process.env.OCTOPRINT_API_KEY || null;
    if (!octoUrl || !apiKey) return res.status(400).json({ ok: false, message: 'octoUrl and apiKey required (or set OCTOPRINT_URL/OCTOPRINT_API_KEY in env)' });
    const job = await enqueuePrint({ filename, octoUrl, apiKey });
    const jobId = job?.id ?? job;
     return res.status(202).json({ ok: true, filename, jobId });
   } catch (err) {
     next(err);
   }
};

