import type { Request, Response } from 'express';
import multer from 'multer';
import * as path from 'path';
import { createPrintJob } from '../services/printjob.service.js';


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

export const uploadHandler = (req: Request, res: Response): void => {
    upload(req, res, async (error: any) => {
        if (error) {
            console.error('Upload error:', error);
            res.status(400).json({ ok: false, error: String(error.message) });
            return;
        }
        if (!req.file) {
            res.status(400).json({ ok: false, error: 'No file uploaded' });
            return;
        }

        try {
            // if user is authenticated, get userId
            const userId = (req as any).user?.id ?? null;
            const job = await createPrintJob({
                userId,
                path: req.file.path,
                originalName: req.file.originalname,
                filename: req.file.filename,
                mimetype: req.file.mimetype,
                size: req.file.size
            });
            res.status(201).json({ ok: true, jobId: job._id, status: job.status });
        } catch (error: unknown) {
            console.error('Error creating print job:', error);
            res.status(500).json({ ok: false, error: (error instanceof Error ? error.message : 'Failed to create print job') });
        }
    });
}