import { Router } from 'express';
import { printOrder } from '../controllers/print.controller.js';

const router = Router();

router.post('/', printOrder);


export default router;