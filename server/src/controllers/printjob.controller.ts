import type { Request, Response, RequestHandler } from 'express';
import multer from 'multer';
import * as path from 'path';
import * as PrintJobService from '../services/printjob.service.js';
import { create } from 'domain';


// storage to disk (uploads/prints)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(process.cwd(), 'uploads', 'prints'));
    },
    filename: (req, file, cb) => {
        const safe = `${Date.now()}-${file.originalname}`;
        cb(null, safe);
    }
});

const upload =  multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
    fileFilter: (req, file, cb) => {
        const allowed = ['application/sla', 'application/octet-stream', 'model/stl', 'model/gltf+json', 'model/gltf-binary', 'application/zip', 'model/obj'];
        // Basic accept by extension if mimetype is not reliable
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(file.mimetype) || ['.stl', '.glb', '.gltf', '.obj', '.zip'].includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Unsupported file type'));
        }
    }
}).single('file');

// ------------------------------------------------------------
// 1. Upload handler
// ------------------------------------------------------------
export const uploadHandler: RequestHandler = async (req, res, next) => {
    try {
        await new Promise<void>((resolve, reject) => {
            upload(req, res, (error: any) => {error ? reject(error) : resolve()});
        });
    } catch (error: any) {
        console.error('Multer upload error:', error);
        return res.status(400).json({ ok: false, error: String(error.message ?? error) });
    }

    if (!req.file) {
        return res.status(400).json({ ok: false, error: 'No file uploaded' });
    }

    try {
        const userId = (req as any).user?.id ?? null; // assuming authentication middleware sets req.user
        const job  = await PrintJobService.createPrintJob({
            userId,
            path: req.file.path,
            originalName: req.file.originalname,
            filename: req.file.filename,
            mimetype: req.file.mimetype,
            size: req.file.size
        });
        return res.status(200).json({ ok: true, jobId: job._id, status: job.status });
    } catch (error) {
        console.error('Error creating print job:', error);
        return next(error);
    }
};

// ------------------------------------------------------------
// 2. Get Print Job by ID
// ------------------------------------------------------------
export const getPrintJob: RequestHandler = async (req, res, next) => {
    const { jobId } = req.params;
    try {
        const pj = await PrintJobService.getPrintJobById(jobId);
        if (!pj) return res.status(404).json({ ok: false, error: 'PrintJob not found' });

        const out = {
            id: pj._id,
            status: pj.status,
            progress: pj.progress ?? null,
            result: pj.result ?? null,
            estimate: pj.result?.estimate ?? null,
            gcodeUrl: pj.result?.gcodeUrl ?? null,
            createdAt: pj.createdAt,
            updatedAt: pj.updatedAt
        };
        return res.status(200).json({ ok: true, printJob: out });
    } catch (error) {
        return next(error);
    }
};