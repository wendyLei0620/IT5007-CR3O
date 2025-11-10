import { Queue } from 'bullmq';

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

export async function enqueuePrint(data: { filename: string; octoUrl?: string; apiKey?: string }) {
  if (!data?.filename) throw new Error('filename required for print job');
  const job = await printQueue.add('print', data, { attempts: 3, removeOnComplete: 1000, removeOnFail: 1000 });
  // 返回完整 job 对象（调用处取 job.id）
  return job;
}