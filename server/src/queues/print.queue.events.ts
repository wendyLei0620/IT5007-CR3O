import mongoose from "mongoose";
import { Queue, QueueEvents } from "bullmq";
import redis from "../lib/redis.js";
import { PrintJob } from "../models/printjob.models.js";


const QUEUE_NAME = 'print-jobs';

 (async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://mongo:27017/course_project_db';
    console.log('Worker: MONGO_URI =', mongoUri);
        try {
            await mongoose.connect(mongoUri, {
                serverSelectionTimeoutMS: 5000,
                connectTimeoutMS: 10000
            });
            console.log('Print Queue Events: connected to MongoDB');
        } catch (error) {
            console.error('Print Queue Events: failed to connect to MongoDB', error);
            process.exit(1);
        }

    const queue = new Queue(QUEUE_NAME, { connection: redis });
    const qEvents = new QueueEvents(QUEUE_NAME, { connection: redis });

    // ensure QueueEvents connection ready before listening
    await qEvents.waitUntilReady();
    console.log('Print Queue Events: connected to BullMQ');

    qEvents.on('progress', async ({ jobId, data }: { jobId: string; data?: any }) => {
        try {
            const bulljob = await queue.getJob(jobId);
            if (!bulljob) {
                console.warn(`Job ${jobId} not found for progress update`);
                return;
            }
            const mongoId = bulljob.data?.jobId;
            if (!mongoId) {
                console.warn(`Job ${jobId} has no associated MongoDB ID`);
                return;
            }
            // 读取当前 PrintJob，确保 result 不是 null（不能在 null 上创建子字段）
            const pj = await PrintJob.findById(mongoId).lean();
            if (!pj) {
                console.warn(`PrintJob ${mongoId} not found for progress update`);
                return;
            }

            if (pj.result === null) {
                await PrintJob.findByIdAndUpdate(mongoId, { $set: { result: {} } });
            }

            // update PrintJob record with progress
            const percent = data && typeof data === 'object' && ('percent' in data) ? (data as any).percent : undefined;
            await PrintJob.findByIdAndUpdate(
                mongoId,
                { $set: { status: 'slicing', 'result.progress': data, progress: percent ?? undefined } }
            );
            console.log(`Job ${mongoId} (bull ${jobId}) progress updated:`, data);
            // can also transmit progress data to clients via WebSocket here
        } catch (error) {
            console.error(`Error updating job ${jobId} progress:`, error);
        }
    });

    qEvents.on('completed', async ({ jobId, returnvalue }) => {
        try {
            const bullJob = await queue.getJob(jobId);
            if (!bullJob) {
                console.warn(`Job ${jobId} not found for completion update`);
                return;
            }
            const mongoId = bullJob.data?.jobId;
            if (!mongoId) {
                console.warn(`Job ${jobId} has no associated MongoDB ID`);
                return;
            }
            let rv = returnvalue;
            try { rv = typeof returnvalue === 'string' ? JSON.parse(returnvalue) : returnvalue; } catch {}
            await PrintJob.findByIdAndUpdate(mongoId, { $set: { status: 'ready', result: rv, progress: 100, completedAt: new Date() } });
            console.log(`Job ${mongoId} (bull ${jobId}) completed successfully.`, rv);
        } catch (error) {
            console.error(`Error updating job ${jobId} completion:`, error);
        }
    });

    qEvents.on('failed', async ({ jobId, failedReason }: { jobId: string; failedReason?: string }) => {
        try {
            const bullJob = await queue.getJob(jobId);
            const mongoId = bullJob?.data?.jobId;
            if (!mongoId) {
                console.warn(`Job ${jobId} has no associated MongoDB ID`);
                return;
            }
            await PrintJob.findByIdAndUpdate(mongoId, { $set: { status: 'failed', result: failedReason, completedAt: new Date() } });
            console.log(`Job ${mongoId} (bull ${jobId}) failed:`, failedReason);
        } catch (error) {
            console.error(`Error updating job ${jobId} failure:`, error);
        }
    });

    // graceful shutdown
    const shutdown = async () => {
        console.log('Print Queue Events: shutting down...');
        try { await qEvents.close(); } catch (error) {};
        try { await queue.close(); } catch (error) {};
        try { await mongoose.disconnect(); } catch (error) {};
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    qEvents.on('error', (err) => console.error('QueueEvents error', err));
 })();
