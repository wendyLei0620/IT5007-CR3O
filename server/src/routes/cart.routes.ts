import { Router } from 'express';
import { authenticateJWT } from '../middlewares/auth.middleware.js';
import upload from '../middlewares/upload.middleware.js'; // 引入 multer 中间件
import { addToCartController, getCartController, removeFromCartController, clearCartController, toggleSelectProductController } from '../controllers/cart.controller.js';

const router = Router();

// Cart routes (with JWT authentication)
router.post('/add', authenticateJWT, upload.single('thumbnail'), addToCartController); // 添加 multer 中间件
router.get('/', authenticateJWT, getCartController);
router.post('/remove', authenticateJWT, removeFromCartController);
router.post('/clear', authenticateJWT, clearCartController);
router.post('/select', authenticateJWT, toggleSelectProductController);

export default router;