import { Router } from 'express';
import { list, create, login } from '../controllers/user.controller.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));
router.get('/users', list);
router.post('/users', create);
router.post('/users/login', login);

export default router;