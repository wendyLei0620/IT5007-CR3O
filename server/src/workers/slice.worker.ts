import mongoose from 'mongoose';
import { Worker, Job } from 'bullmq';
import { startSlicing } from '../services/slice.service.js';
import { URL } from 'url';

const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
function parseRedis(urlStr: string) {
  try { const u = new URL(urlStr); return { host: u.hostname, port: Number(u.port || 6379) }; } catch { return { host: 'redis', port: 6379 }; }
}
const redisConn = parseRedis(REDIS_URL);

const QUEUE = 'slice-jobs';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/course_project_db';

async function processJob(job: Job) {
  const { filename } = job.data as { filename: string };
  if (!filename) throw new Error('filename missing');
  console.log('slicer.worker: processing', filename, 'job', job.id);
  const gcodePath = await startSlicing(filename);
  console.log('slicer.worker: finished', job.id, '->', gcodePath);
  return { gcodePath };
}

(async () => {
  // optional mongo connect if you update DB statuses
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('slicer.worker: connected to mongo');
  } catch (e) {
    console.warn('slicer.worker: mongo connect failed, continuing without DB');
  }

  const worker = new Worker(QUEUE, async job => {
    try {
      return await processJob(job);
    } catch (err) {
      console.error('slicer.worker: job failed', job.id, err);
      throw err;
    }
  }, { connection: redisConn });

  worker.on('completed', job => console.log('job completed', job.id));
  worker.on('failed', (job, err) => console.error('job failed', job?.id, err));
  console.log('slicer.worker: listening on', QUEUE);
})();

