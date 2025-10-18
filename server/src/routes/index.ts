import { Router } from 'express';
import { list, create } from '../controllers/user.controller.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));
router.get('/users', list);
router.post('/users', create);

export default router;