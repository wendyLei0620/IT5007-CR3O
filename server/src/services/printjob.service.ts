import { Queue } from 'bullmq';
import redis from '../lib/redis.js';
import { Types } from 'mongoose';
import { PrintJob } from '../models/printjob.models.js';

// queue name
const printQueue = new Queue('print-jobs', {
    connection: redis // bullmq accepts ioredis instance
});

interface CreateJobParams {
    userId?: string | null;
    path: string;
    originalName: string;
    filename: string;
    mimetype: string;
    size: number;
}

/**
 * 
 * @param params 
 * @returns created PrintJob document
 */
export async function createPrintJob(params: CreateJobParams) {
    // persis job record
    const doc = new PrintJob({
        userId: params.userId,
        filename: params.filename,
        originalName: params.originalName,
        mimetype: params.mimetype,
        size: params.size,
        status: 'uploaded'
    });
    await doc.save();

    // enqueue job
    await printQueue.add('slice', {
        jobId: doc._id.toString(),
        filePath: params.path,
        originalName: params.originalName,
        userId: params.userId
    }, {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 2000
        }
    });

    // update status to queued
    doc.status = 'queued';
    await doc.save();
    
    return doc;
}

/**
 * 
 * @param id 
 * @returns PrintJob document or null if not found
 */
export async function getPrintJobById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
        return null;
    }
    const pj = await PrintJob.findById(id).lean();
    return pj;
}