import { Router } from 'express';
import { uploadHandler } from '../controllers/printjob.controller.js';

const router = Router();

router.post('/upload', uploadHandler);

export default router;