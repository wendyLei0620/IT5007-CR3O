import { Router } from 'express';
import userRoutes from './user.routes.js';
import authRoutes from './auth.routes.js';
import modelsRoutes from './models.routes.js';
import printsRouter from './prints.routes.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/models', modelsRoutes);


router.use('/prints', printsRouter);
export default router;