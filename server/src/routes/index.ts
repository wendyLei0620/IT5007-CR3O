import { Router } from 'express';
import { list, create, login } from '../controllers/user.controller.js';
import { loginLimiter } from '../middlewares/limiter.middleware.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));

// User routes
router.get('/users', list);
router.post('/users', create);

// Login route with rate limiter middleware
router.post('/users/login', loginLimiter, login);

export default router;