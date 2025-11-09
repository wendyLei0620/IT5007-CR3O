import { Router } from 'express';
import { sliceModel } from '../controllers/slice.controller.js';

const router = Router();

router.post('/', sliceModel);

export default router;