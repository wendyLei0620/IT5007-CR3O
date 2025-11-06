import { Router } from 'express';
import { uploadHandler, getPrintJob } from '../controllers/printjob.controller.js';

const router = Router();

router.post('/upload', uploadHandler);

router.get('/:jobId', getPrintJob);

export default router;