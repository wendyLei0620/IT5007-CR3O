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
router.put('/:addressIndex', authenticateJWT, updateAddressController); // Update address
router.delete('/:addressIndex', authenticateJWT, deleteAddressController); // Delete address

export default router;
