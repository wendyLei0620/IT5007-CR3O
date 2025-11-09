import { Router } from 'express';
import { authenticateJWT } from '../middlewares/auth.middleware.js'; // import JWT authentication middleware
import { createOrderController, processPaymentController, cancelOrderController } from '../controllers/order.controller.js'; // import order controllers

const router = Router();

router.use(authenticateJWT); // apply JWT authentication middleware to all routes

router.post('/create', createOrderController);
router.post('/pay', processPaymentController);
router.delete('/cancel', cancelOrderController);

export default router;
