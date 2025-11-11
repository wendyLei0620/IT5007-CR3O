import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';
import IORedis from 'ioredis';
import { Worker, Job } from 'bullmq';
import Order from '../models/order.model.js';

const UPLOAD_DIR = process.env.UPLOAD_DIR || '/usr/src/app/uploads/gcode';
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const redisClient = new (IORedis as any)(REDIS_URL);


async function reconnectPrinter(octoUrl: string, apiKey: string) {
    try {
        await axios.post(`${octoUrl.replace(/\/$/, '')}/api/connection`,{
            command: "connect"
        }, {
            headers: { 'X-Api-Key': apiKey },
        });
        console.log('Printer reconnect successfully');
    } catch (error: any) {
        console.error('Reconnect printer error:', error?.message || error);
        throw new Error('Failed to reconnect printer');
    }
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
    await reconnectPrinter(octoUrl, apiKey);
    const res = await uploadAndStartPrint(filename, octoUrl, apiKey, job);
    // upload + select 完成，开始监控 OctoPrint 打印进度
    const monitorResult = await monitorOctoPrintJob(job, octoUrl, apiKey, { pollMs: 4000, timeoutMs: 2000 * 60 * 60 });

    // 删除 OctoPrint 端的 gcode 文件，节省空间
    if (monitorResult.ok) {
        await deleteGcodeFile(res.gcodePath, octoUrl, apiKey);
    }

    // update order status after print completed
    if (orderId && monitorResult.ok) {
        await Order.findByIdAndUpdate(orderId, { status: 'finished printing', updatedAt: new Date() });
    }
    // 将 upload 返回与监控结果合并返回给 job.returnvalue
    return { ok: true, remotePath: res.remotePath, monitor: monitorResult };
  } catch (err) {
    await job.updateProgress({ stage: 'failed', percent: 0 });
    throw err;
  }
}, { connection: { host: redisCfg.host, port: redisCfg.port } })

worker.on('completed', job => console.log('print.worker: job completed', job.id));
worker.on('failed', (job, err) => console.error('print.worker: job failed', job?.id, err));
console.log('print.worker: listening on print-jobs');