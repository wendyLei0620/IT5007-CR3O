import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';
import IORedis from 'ioredis';
import { Worker, Job } from 'bullmq';
import Order from '../models/order.model.js';
import { Types } from 'mongoose';

const UPLOAD_DIR = process.env.UPLOAD_DIR || '/usr/src/app/uploads/gcode';
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const redisClient = new (IORedis as any)(REDIS_URL);

// 避免 ioredis 未处理的错误导致进程退出
redisClient.on('error', (err: any) => {
  console.error('print.worker: redis error', err?.message || err);
});
redisClient.on('connect', () => {
  console.log('print.worker: redis connected');
});

async function reconnectPrinter(octoUrl: string, apiKey: string, options?: { maxAttempts?: number; initialDelayMs?: number; backoff?: number; pauseDelayMs?: number}) {
    const maxAttempts = options?.maxAttempts ?? 5;
    const initialDelayMs = options?.initialDelayMs ?? 1000;
    const backoff = options?.backoff ?? 2;
    const pauseDelayMs = options?.pauseDelayMs ?? 5 * 60 * 1000;

    let attempt = 0;
    let delay = initialDelayMs;
    const url = `${octoUrl.replace(/\/$/, '')}/api/connection`;

    while (attempt < maxAttempts) {
        attempt++;
        try {
            await axios.post(url, { command: "connect" }, { headers: { 'X-Api-Key': apiKey }, timeout: 10000 });
            console.log('Printer reconnect successfully on attempt', attempt);
            return { ok: true, attempts: attempt };
        }catch (err: any) {
            console.warn(`Printer reconnect attempt ${attempt} failed:`, err?.message || String(err));
            if (attempt >= maxAttempts) {
                console.error(`Reconnect failed after ${attempt} attempts, pausing further immediate retries for ${pauseDelayMs}ms`);
                return { ok: false, attempts: attempt, paused: true, pauseDelayMs};
            }
            // 等待并指数退避
            const jitter = Math.floor(Math.random() * 300);
            await new Promise(r => setTimeout(r, delay + jitter));
            delay = Math.min(delay * backoff, 60 * 1000);
        } 
    }
    return { ok: false, attempts: attempt, paused: true, pauseDelayMs};
}

async function uploadAndStartPrint(filename: string, octoUrl: string, apiKey: string, job: Job) {
    const filePath = path.join(UPLOAD_DIR, filename);
    if (!fs.existsSync(filePath)) throw new Error('gcode file not found: ' + filePath);

    // upload
    // await job.updateProgress({ stage: 'upload', percent: 0 });
    const form  = new FormData();
    form.append('file', fs.createReadStream(filePath));
    form.append('select', 'true');
    form.append('print', 'true');

    const uploadUrl = `${octoUrl.replace(/\/$/, '')}/api/files/local`;
    const uploadRes = await axios.post(uploadUrl, form, {
        headers: {
            ...form.getHeaders(),
            'X-Api-Key': apiKey
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 120000
    });
    
    // get gcodePath from response
    const gcodePath = uploadRes.data?.files?.local?.path || uploadRes.data?.files?.local?.name || filename;
    const remotePath = uploadRes.data?.files?.local?.refs?.resource || `${octoUrl}/api/files/local/${gcodePath}`;

    return { remotePath, gcodePath, uploadRes: uploadRes.data };
}

// Monitor OctoPrint job progress and publish updates via Redis + BullMQ job.updateProgress
async function monitorOctoPrintJob(job: Job, octoUrl: string, apiKey: string, opts?: { pollMs?: number; timeoutMs?: number }) {
    const pollMs = opts?.pollMs ?? 4000;
    const timeoutMs = opts?.timeoutMs ?? 2000 * 60 * 60; // 2 hours
    const start = Date.now();

    const channel = `job-progress:${job.id}`;

    while (true) {
        try {
            const res = await axios.get(`${octoUrl.replace(/\/$/, '')}/api/job`, { headers: { 'X-Api-Key': apiKey }, timeout: 5000 });
            const data = res.data;
            const percent = data?.progress?.completion ?? null;
            const state = data?.state ?? null;

            const payload = { jobId: job.id, stage: 'printing', percent, state, raw: data, timestamp: Date.now() };

            // update bull job progress
            try { await job.updateProgress(payload); } catch (e) { /* ignore */ }

            // publish via redis so web process can forward to sockets
            try { await redisClient.publish(channel, JSON.stringify(payload)); } catch (e) { /* ignore */ }

            if (percent !== null && percent >= 99.9) {
                const finalPayload = { ...payload, stage: 'finished', percent: 100 };
                try { await job.updateProgress(finalPayload); } catch (e) { /* ignore */ }
                try { await redisClient.publish(channel, JSON.stringify(finalPayload)); } catch (e) { /* ignore */ }
                return { ok: true, reason: 'completed', raw: data };
            }

            if (state && /error|failed/i.test(String(state))) {
                const failPayload = { ...payload, stage: 'error' };
                try { await job.updateProgress(failPayload); } catch (e) { /* ignore */ }
                try { await redisClient.publish(channel, JSON.stringify(failPayload)); } catch (e) { /* ignore */ }
                return { ok: false, reason: 'error', raw: data };
            }

            if (Date.now() - start > timeoutMs) {
                const timeoutPayload = { jobId: job.id, stage: 'timeout', percent: percent ?? 0, timestamp: Date.now() };
                try { await job.updateProgress(timeoutPayload); } catch (e) { /* ignore */ }
                try { await redisClient.publish(channel, JSON.stringify(timeoutPayload)); } catch (e) { /* ignore */ }
                return { ok: false, reason: 'timeout' };
            }
        } catch (err: any) {
            // publish transient error info
            try { await redisClient.publish(channel, JSON.stringify({ jobId: job.id, stage: 'poll_error', message: err?.message || String(err), timestamp: Date.now() })); } catch (e) { /* ignore */ }
        }

        await new Promise(r => setTimeout(r, pollMs));
    }
}

async function deleteGcodeFile(gcodePath: string, octoUrl: string, apiKey: string) {
    try {
        await axios.delete(`${octoUrl.replace(/\/$/, '')}/api/files/local/${gcodePath}`,{
            headers: { 'X-Api-Key': apiKey },
        });
        console.log(`Deleted gcode file: ${gcodePath}`);
    } catch (error: any) {
        console.error(`Delete gcode file error: ${gcodePath}`, error?.message);
    }
}

function parseRedis(url?: string) {
  try {
    if (!url) return { host: 'redis', port: 6379 };
    const u = new URL(url);
    return { host: u.hostname, port: Number(u.port || 6379) };
  } catch {
    return { host: 'redis', port: 6379 };
  }
}
const redisCfg = parseRedis(process.env.REDIS_URL || process.env.REDIS || undefined);

const worker = new Worker('print-jobs', async (job: Job) => {
    const { filename, octoUrl, apiKey, orderId } = job.data as { filename: string; octoUrl: string; apiKey: string; orderId?: string };
    try {
    await job.updateProgress({ stage: 'starting', percent: 0 });
    // 尝试 reconnect printer，防止断线
    const reconnectResult = await reconnectPrinter(octoUrl, apiKey, { maxAttempts: 5, initialDelayMs: 1000, backoff: 2, pauseDelayMs: 5 * 60 * 1000 });
    if(!reconnectResult.ok) {
        // publish paused state and mark job progress
        const pausedPayload = { jobId: job.id, stage: 'paused', message: `Reconnect failed after ${reconnectResult.attempts} attempts; paused for ${reconnectResult.pauseDelayMs}ms`, timestamp: Date.now() };
        try { await job.updateProgress(pausedPayload); } catch (e) { /* ignore */ }
        try { await redisClient.publish(`job-progress:${job.id}`, JSON.stringify(pausedPayload)); } catch (e) { /* ignore */ }
        // 抛出错误使 job 进入 failed（或由队列策略决定重试），同时表明是 pause 情况
        throw new Error(`Reconnect paused after ${reconnectResult.attempts} attempts`);
    }
    const res = await uploadAndStartPrint(filename, octoUrl, apiKey, job);
    // upload + select 完成，开始监控 OctoPrint 打印进度
    const monitorResult = await monitorOctoPrintJob(job, octoUrl, apiKey, { pollMs: 4000, timeoutMs: 2000 * 60 * 60 });

    // 删除 OctoPrint 端的 gcode 文件，节省空间
    if (monitorResult.ok) {
        await deleteGcodeFile(res.gcodePath, octoUrl, apiKey);
    }

    // update order status after print completed
    if (orderId && monitorResult.ok) {
        if (Types.ObjectId.isValid(orderId)) {
            await Order.findByIdAndUpdate(orderId, { status: 'finished printing', updatedAt: new Date() });
        } else {
            await Order.findOneAndUpdate({ orderNumber: orderId }, { status: 'finished printing', updatedAt: new Date() });
        }
    }
    // 将 upload 返回与监控结果合并返回给 job.returnvalue
    return { ok: true, remotePath: res.remotePath, monitor: monitorResult };
  } catch (err) {
    await job.updateProgress({ stage: 'failed', percent: 0 });
    throw err;
  }
}, { connection: { host: redisCfg.host, port: redisCfg.port } })

worker.on('error', err => console.error('print.worker: worker error', err));
worker.on('completed', job => console.log('print.worker: job completed', job.id));
worker.on('failed', (job, err) => console.error('print.worker: job failed', job?.id, err));
console.log('print.worker: listening on print-jobs');