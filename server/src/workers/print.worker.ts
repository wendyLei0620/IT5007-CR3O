import mongoose from 'mongoose';
import { Worker, Job} from 'bullmq';
import redis from '../lib/redis.js';
import { PrintJob } from '../models/printjob.models.js';
import * as fs from 'fs/promises';

// process print jobs - placeholder for slicing logic
async function processSlice(jb: Job) {
    const { jobId, filePath } = jb.data as { jobId: string; filePath: string; };
    console.log('Worker processing slice job', jobId, filePath);

    // mark slicing started
    await PrintJob.findByIdAndUpdate(jobId, { status: 'slicing', startedAt: new Date(), progress: 0 });

    // report progress
    await jb.updateProgress({ step: 'slicing', percent: 10});
    await PrintJob.findByIdAndUpdate(jobId, { progress: 10 });

    // TODO: call actual slicer (CuraEngine, PrusaSlicer, etc.) in container
    // For now simulate work ad compute a dummy estimate
    await new Promise((r) => setTimeout(r, 2500)); // simulate slicing time
    await jb.updateProgress({ step: 'slicing', percent: 50 });
    await PrintJob.findByIdAndUpdate(jobId, { progress: 50 });

    await new Promise((r) => setTimeout(r, 2500)); // simulate slicing time
    await jb.updateProgress({ step: 'slicing', percent: 90 });
    await PrintJob.findByIdAndUpdate(jobId, { progress: 90 });

    // read file size as simple metric
    let gramsEstimate = 0;
    try {
        const stat = await fs.stat(filePath);
        gramsEstimate = Math.max(1, Math.round(stat.size / (1024 * 1024))); // 1g per MB
    } catch (error) {
        console.warn('Error reading file stats:', error);
    }

    const result = {
    estimate: {
        time_minutes: 60, // placeholder for actual time estimate
        filament_g: gramsEstimate
        },
    gcodeUrl: null // would be set to actual G-code file URL after slicing
    };

    await PrintJob.findByIdAndUpdate(jobId, { status: 'ready', result, progress: 100, completedAt: new Date() });
    await jb.updateProgress({ step: 'done', percent: 100 });

    return result;
}

// make sure connect first then start worker

(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/course_project_db';
    try{
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 10000
        });
        console.log('Worker: connected to MongoDB');
    } catch (error) {
        console.error('Worker: failed to connect to MongoDB', error);
        process.exit(1);
    }

    const worker = new Worker('print-jobs', async (job) => {
        try {
            return await processSlice(job);
        } catch (error) {
            console.error('Worker error:', error);
            if (job.data?.jobId) {
                await PrintJob.findByIdAndUpdate(job.data.jobId, { status: 'failed', result: {error: String(error)} });
            }
            throw error;
        }
    }, {
        connection: redis,
        concurrency: 1
    });

    worker.on('completed', (job) => {
        console.log(`Job ${job.id} has completed!`);
    });

    worker.on('failed', (job, err) => {
        console.error(`Job ${job?.id} has failed with error: ${err.message}`);
    });
})();