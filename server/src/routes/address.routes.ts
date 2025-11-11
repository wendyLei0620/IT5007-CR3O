import { Router } from 'express';
import { authenticateJWT } from '../middlewares/auth.middleware.js';
import { 
  addAddressController, 
  getUserAddressesController, 
  updateAddressController, 
  deleteAddressController 
} from '../controllers/address.controller.js';

const router = Router();

// Address routes (with JWT authentication)
router.post('/add', authenticateJWT, addAddressController);          // Add address
router.get('/', authenticateJWT, getUserAddressesController);        // Get all addresses
router.put('/:addressId', authenticateJWT, updateAddressController); // Update address by ID
router.delete('/:addressId', authenticateJWT, deleteAddressController); // Delete address by ID

export default router;
