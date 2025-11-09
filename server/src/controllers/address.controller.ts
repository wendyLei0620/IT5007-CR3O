import type { Request, Response } from 'express';
import { addAddress, getUserAddresses, updateAddress, deleteAddress } from '../services/address.service.js';

/**
 * Controller to add address for user
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function addAddressController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { recipient, phone, country, city, detail, postalCode } = req.body;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (!recipient || !phone || !country || !city || !detail || !postalCode) {
    return res.status(400).json({
      ok: false,
      error: 'Missing required fields (recipient, phone, country, city, detail, postalCode)'
    });
  }

  try {
    const address = await addAddress(userId, {
      recipient,
      phone,
      country,
      city,
      detail,
      postalCode
    });

    res.status(201).json({ ok: true, data: address });
  } catch (err: any) {
    console.error('Error adding address:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to add address' });
  }
}

/**
 * Controller to get all addresses for user
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function getUserAddressesController(req: Request, res: Response) {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  try {
    const addresses = await getUserAddresses(userId);
    res.json({ ok: true, data: addresses });
  } catch (err: any) {
    console.error('Error getting addresses:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to get addresses' });
  }
}

/**
 * Controller to update address
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function updateAddressController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { addressIndex } = req.params;
  const addressData = req.body;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (addressIndex === undefined || isNaN(Number(addressIndex))) {
    return res.status(400).json({ ok: false, error: 'Invalid addressIndex' });
  }

  try {
    const address = await updateAddress(userId, Number(addressIndex), addressData);
    res.json({ ok: true, data: address });
  } catch (err: any) {
    console.error('Error updating address:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to update address' });
  }
}

/**
 * Controller to delete address
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function deleteAddressController(req: Request, res: Response) {
  const userId = req.user?.id;
  const { addressIndex } = req.params;

  if (!userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  if (addressIndex === undefined || isNaN(Number(addressIndex))) {
    return res.status(400).json({ ok: false, error: 'Invalid addressIndex' });
  }

  try {
    const result = await deleteAddress(userId, Number(addressIndex));
    res.json({ ok: true, data: result });
  } catch (err: any) {
    console.error('Error deleting address:', err);
    res.status(400).json({ ok: false, error: err.message || 'Failed to delete address' });
  }
}
