import type { Request, Response } from 'express';
import { getSketchfabModels } from '../services/model.service.js';

export const listModels = async (req: Request, res: Response): Promise<void> => {
    try {
        const rawCount = Number(req.query.count);
        const count = Number.isNaN(rawCount) ? 24 : Math.min(Math.max(rawCount, 1), 24); // clamp 1..24
        const cursor = req.query.cursor ? String(req.query.cursor) : undefined; 
        const refresh = (req.query.refresh === '1' || String(req.query.refresh) === 'true');

        const models = await getSketchfabModels({ count, cursor, refresh });

        res.json({ ok: true, models: models });

    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error('Error fetching Sketchfab models:', error);
            res.status(500).json({ ok: false, error: error.message });
        } else {
            console.error('Unknown error fetching Sketchfab models:', error);
            res.status(500).json({ ok: false, error: 'Failed to fetch models' });
        }
    }
}