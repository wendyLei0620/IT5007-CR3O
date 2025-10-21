import { Router } from 'express';
import { list, create, login } from '../controllers/user.controller.js';
import { loginLimiter } from '../middlewares/limiter.middleware.js';
import { resendVerificationEmail, verifyEmail  } from '../controllers/auth.controller.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));

// User routes
router.get('/users', list);
router.post('/users', create);

// Login route with rate limiter middleware
router.post('/users/login', loginLimiter, login);

// Email verification route
router.get('/auth/verify-email', verifyEmail);

// Resend verification email route
router.post('/auth/resend-verification-email', resendVerificationEmail);

export default router;