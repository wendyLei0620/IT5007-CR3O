import { Redis } from 'ioredis';
import { getIo } from './socket.js';


const sub = new Redis(process.env.REDIS_URL || 'redis://redis:6379');
export function startRedisSocketBridge() {
  sub.psubscribe('job-progress:*', (err) => { if (err) console.error('psub error', err); });
  sub.on('pmessage', (_pattern, channel, message) => {
    try {
      const payload = JSON.parse(message);
      const jobId = payload?.jobId;
      if (!jobId) return;
      const io = getIo();
      io.to(`job:${jobId}`).emit('job-progress', payload);
    } catch (e) { console.warn('invalid job-progress message', e); }
  });
}