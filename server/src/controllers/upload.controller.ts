import { ok } from 'assert';
import type { RequestHandler } from 'express';
import path from 'path';

export const uploadModel: RequestHandler = async (req, res, next) => {
    try{
        if (!req.file) {
            return res.status(400).json({ ok: false, message: 'No file uploaded' });
        }
        const savedName = path.basename(req.file.filename || req.file.originalname);
        return res.status(201).json({ ok: true, filename: savedName });
    } catch (err) {
        return next(err);
    }
}