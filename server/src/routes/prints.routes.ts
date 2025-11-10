import { Router } from 'express';
import { printModel } from '../controllers/print.controller.js';

const router = Router();

router.post('/upload', printModel);

// router.get('/:jobId', getPrintJob);

export default router;