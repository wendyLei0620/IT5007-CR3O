import { Router } from 'express';
import userRoutes from './user.routes.js';
import authRoutes from './auth.routes.js';
import modelsRoutes from './models.routes.js';
import printsRouter from './prints.routes.js';
import cartRoutes from './cart.routes.js';
import orderRoutes from './order.routes.js';
import addressRoutes from './address.routes.js';
import sliceRoute from './slice.routes.js';
import uploadRouter from './upload.routes.js';

const router = Router();

router.get('/', (_req, res) => res.json({ ok: true, msg: 'API root' }));

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/models', modelsRoutes);
router.use('/prints', printsRouter);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/addresses', addressRoutes);
router.use('/slice', sliceRoute);
router.use('/upload', uploadRouter);



export default router;