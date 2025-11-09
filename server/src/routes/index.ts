import { Router } from 'express';
import userRoutes from './user.routes.js';
import authRoutes from './auth.routes.js';
import modelsRoutes from './models.routes.js';
import printsRouter from './prints.routes.js';
import cartRoutes from './cart.routes.js';
import sliceRoute from './slice.routes.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/models', modelsRoutes);


router.use('/prints', printsRouter);
router.use('/slice', sliceRoute);

router.use('/cart', cartRoutes);


export default router;