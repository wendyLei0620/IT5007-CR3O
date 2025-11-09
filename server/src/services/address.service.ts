import User from '../models/user.models.js';

/**
 * Add address to user's address list
 */
export async function addAddress(userId: string, addressData: any) {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error('User not found');
  }

  // Validate required fields
  const { recipient, phone, country, city, detail, postalCode } = addressData;
  if (!recipient || !phone || !country || !city || !detail || !postalCode) {
    throw new Error('Missing required address fields');
  }

  // Create address object
  const address = {
    recipient,
    phone,
    country,
    city,
    detail,
    postalCode
  };

  // Add to user's addresses array
  if (!user.addresses) {
    user.addresses = [];
  }

  user.addresses.push(address);
  await user.save();

  return address;
}

/**
 * Get all addresses for user
 */
export async function getUserAddresses(userId: string) {
  const user = await User.findById(userId).select('addresses');
  
  if (!user) {
    throw new Error('User not found');
  }

  return user.addresses || [];
}

/**
 * Update address
 */
export async function updateAddress(userId: string, addressIndex: number, addressData: any) {
  const user = await User.findById(userId);
  
  if (!user || !user.addresses || addressIndex < 0 || addressIndex >= user.addresses.length) {
    throw new Error('Address not found');
  }

  const { recipient, phone, country, city, detail, postalCode } = addressData;

  // Update only provided fields
  if (recipient) user.addresses[addressIndex].recipient = recipient;
  if (phone) user.addresses[addressIndex].phone = phone;
  if (country) user.addresses[addressIndex].country = country;
  if (city) user.addresses[addressIndex].city = city;
  if (detail) user.addresses[addressIndex].detail = detail;
  if (postalCode) user.addresses[addressIndex].postalCode = postalCode;

  await user.save();

  return user.addresses[addressIndex];
}

/**
 * Delete address
 */
export async function deleteAddress(userId: string, addressIndex: number) {
  const user = await User.findById(userId);
  
  if (!user || !user.addresses || addressIndex < 0 || addressIndex >= user.addresses.length) {
    throw new Error('Address not found');
  }

  user.addresses.splice(addressIndex, 1);
  await user.save();

  return { message: 'Address deleted successfully' };
}
