import { Router } from 'express';
import { sliceModel, sliceStatus } from '../controllers/slice.controller.js';

const router = Router();

router.post('/', sliceModel);
router.get('/job/:jobId', sliceStatus);

export default router;