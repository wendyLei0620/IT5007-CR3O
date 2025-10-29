import { Router } from 'express';
import { list, create, login } from '../controllers/user.controller.js';
import { loginLimiter } from '../middlewares/limiter.middleware.js';

const router = Router();

router.get('/', list);
router.post('/', create);
router.post('/login', loginLimiter, login);

export default router;