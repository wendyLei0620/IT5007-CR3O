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

    qEvents.on('progress', async ({ jobId, data }) => {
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
            // update PrintJob record with progress
            await PrintJob.findByIdAndUpdate(mongoId, { $set: { status: 'slicing', 'result.progress': data } });
            console.log(`Job ${jobId} progress updated:`, data);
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
            await PrintJob.findByIdAndUpdate(mongoId, { $set: { status: 'ready', 'result': rv } });
            console.log(`Job ${jobId} completed successfully.`, rv);
        } catch (error) {
            console.error(`Error updating job ${jobId} completion:`, error);
        }
    });

    qEvents.on('failed', async ({ jobId, failedReason }) => {
        try {
            const bullJob = await queue.getJob(jobId);
            const mongoId = bullJob?.data?.jobId;
            if (!mongoId) {
                console.warn(`Job ${jobId} has no associated MongoDB ID`);
                return;
            }
            await PrintJob.findByIdAndUpdate(mongoId, { $set: { status: 'failed', 'result.error': failedReason } });
            console.log(`Job ${jobId} failed:`, failedReason);
        } catch (error) {
            console.error(`Error updating job ${jobId} failure:`, error);
        }
    });

    qEvents.on('error', (err) => console.error('QueueEvents error', err));
 })();
