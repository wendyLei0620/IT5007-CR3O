import { Router } from 'express';
import { authenticateJWT } from '../middlewares/auth.middleware.js'; // import JWT authentication middleware
import { addToCartController, getCartController, removeFromCartController, clearCartController, toggleSelectProductController } from '../controllers/cart.controller.js'; // import cart controllers

const router = Router();

// Cart routes (with JWT authentication)
router.post('/add', authenticateJWT, addToCartController);
router.get('/', authenticateJWT, getCartController);
router.post('/remove', authenticateJWT, removeFromCartController);
router.post('/clear', authenticateJWT, clearCartController);
router.post('/select', authenticateJWT, toggleSelectProductController);  // toggle product selection

export default router;