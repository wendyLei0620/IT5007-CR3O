import type { Request, Response } from 'express';
import { addToCart, getCart, removeFromCart, clearCart, toggleSelectProduct } from '../services/cart.service.js';
import { createProduct } from '../services/product.service.js';
import { uploadThumbnail } from '../services/awss3.service.js';
import { Material } from '../models/product.model.js';

/**
 * Controller to add merchandise to cart
 * Creates the product when adding to cart (lazy creation)
 * @param req - Express request object with productData in body
 * @param res - Express response object
 * @returns 
 */

export async function addToCartController(req: Request, res: Response) {
  
  const userId = req.user?.id;
  const { name, material, color, price, quantity, gcodeLocalName } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
  const thumbnailFile = files?.thumbnail?.[0];

  if (!userId || !name || !material || !color || price === undefined) {
    return res.status(400).json({
       ok: false, error: 'Missing userId or required product fields (name, material, color, price)' 
      });
  }

  if (!gcodeLocalName || !thumbnailFile) {
    return res.status(400).json({
      ok: false, 
      error: 'Missing gcodeLocalName or thumbnail file'
    });
  }

  //将字符串转换为数字
  const priceNum = parseFloat(price);
  const quantityNum = quantity ? parseInt(quantity, 10) : 1;  // ← 添加这行
  
  // Validate price
  if (isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({
      ok: false, error: 'Price must be a non-negative number'
    });
  }

    // Validate quantity
  if (isNaN(quantityNum) || quantityNum < 1) {
    return res.status(400).json({
      ok: false, error: 'Quantity must be a positive number'
    });
  }

  // Validate material enum
  if (!Object.values(Material).includes(material)) {
    return res.status(400).json({
      ok: false, error: `Invalid material. Allowed values: ${Object.values(Material).join(', ')}`
    });
  }

  // Validate color format (hex color code like #FFFFFF)
  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
  if (!hexColorRegex.test(color)) {
    return res.status(400).json({
      ok: false, error: 'Color must be a valid hex code (e.g., #FFFFFF, #808080, #FFA500)'
    });
  }
  
  try {
    // 1. 接收 Blob，转成 Buffer，上传到 S3，获得 imageUrl
    const imageUrl = await uploadThumbnail(thumbnailFile.buffer, userId);
    console.log('--- S3 Upload Success! Image URL:', imageUrl);

    // 2. 创建产品，保存 imageUrl 和 gcodeLocalName
    const productId = await createProduct(userId, {
      name,
      material,
      color,
      price: priceNum,
      imageUrl,
      gcodeLocalName  // ← 保存到 product model
    });
    
    if (!productId) {
        throw new Error('Database failed to create product entry.'); // 抛出错误，让 catch 捕获
    }
    console.log('--- Create Product Success! Product ID:', productId);
    
    // 3. add to cart
    const cart = await addToCart(userId, productId, quantityNum);
    console.log('--- Add to Cart Success!', cart);

    res.json({ ok: true, data: { cart } });
  } catch (err) {
    console.error('Error adding to cart:', err);
    res.status(500).json({ ok: false, error: 'Failed to add to cart' });
  }
}

/**
 * Controller to get user's cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function getCartController(req: Request, res: Response) {
  const userId = req.user?.id; // get userId from JWT
  if (!userId) {
    return res.status(400).json({ ok: false, error: 'Missing userId' });
  }
  try {
    const cart = await getCart(userId);
    console.log('✅ Cart retrieved successfully');
    console.log('Cart data:', cart);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to get cart' });
  }
}

/**
 * Controller to remove merchandise from cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function removeFromCartController(req: Request, res: Response) {
  const userId = req.user?.id;  // get userId from JWT
  const { productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ ok: false, error: 'Missing userId or productId' });
  }
  try {
    const cart = await removeFromCart(userId, productId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to remove from cart' });
  }
}

/**
 * Controller to clear user's cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function clearCartController(req: Request, res: Response) {
  const userId = req.user?.id; // get userId from JWT
  if (!userId) {
    return res.status(400).json({ ok: false, error: 'Missing userId' });
  }
  try {
    const cart = await clearCart(userId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to clear cart' });
  }
}

/**
 * Controller to toggle selected status of a product in cart
 * @param req - Express request object
 * @param res - Express response object
 * @returns 
 */
export async function toggleSelectProductController(req: Request, res: Response) {
  const userId = req.user?.id;  // get userId from JWT
  const { productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ ok: false, error: 'Missing userId or productId' });
  }
  try {
    const cart = await toggleSelectProduct(userId, productId);
    res.json({ ok: true, data: cart });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to toggle product selection' });
  }
}