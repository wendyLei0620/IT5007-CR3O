import { Router } from 'express';
import { resendVerificationEmail, verifyEmail } from '../controllers/auth.controller.js';

const router = Router();

router.get('/verify-email', verifyEmail);
router.post('/resend-verification-email', resendVerificationEmail);

export default router;