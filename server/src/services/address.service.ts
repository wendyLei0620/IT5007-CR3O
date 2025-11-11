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
  } as any;

  // Add to user's addresses array
  if (!user.addresses) {
    user.addresses = [];
  }

  user.addresses.push(address);
  await user.save();

  // 保存后返回包含 _id 的地址对象
  return user.addresses[user.addresses.length - 1];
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
 * Update address by addressId
 */
export async function updateAddress(userId: string, addressId: string, addressData: any) {
  const user = await User.findById(userId);
  
  if (!user || !user.addresses) {
    throw new Error('User not found');
  }

  const address = (user.addresses as any).id(addressId);
  
  if (!address) {
    throw new Error('Address not found');
  }

  const { recipient, phone, country, city, detail, postalCode } = addressData;

  // Update only provided fields
  if (recipient !== undefined) address.recipient = recipient;
  if (phone !== undefined) address.phone = phone;
  if (country !== undefined) address.country = country;
  if (city !== undefined) address.city = city;
  if (detail !== undefined) address.detail = detail;
  if (postalCode !== undefined) address.postalCode = postalCode;

  await user.save();

  return address;
}

/**
 * Delete address by addressId
 */
export async function deleteAddress(userId: string, addressId: string) {
  const user = await User.findById(userId);
  
  if (!user || !user.addresses) {
    throw new Error('User not found');
  }

  // 使用 findIndex 和 splice 删除
  const index = user.addresses.findIndex((addr: any) => addr._id.toString() === addressId);
  
  if (index === -1) {
    throw new Error('Address not found');
  }

  user.addresses.splice(index, 1);
  await user.save();

  return { message: 'Address deleted successfully' };
}
