import Cart from '../models/cart.model.js';
import { Types } from 'mongoose';       

//add to cart
export async function addToCart(userId: string, productId: string, quantity: number = 1) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity }]
    });
    return cart;
  }

  const item = cart.items.find(
    (i: any) => i.product.toString() === productId
  );
  if (item) {
    item.quantity += quantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }
  cart.updatedAt = new Date();
  await cart.save();
  return cart;
}

//get cart
export async function getCart(userId: string) {
  return Cart.findOne({ user: userId }).populate('items.product');
}

//remove from cart
export async function removeFromCart(userId: string, productId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;

  // 找到要移除的商品索引
  const idx = cart.items.findIndex(
    (i: any) => i.product.toString() === productId
  );
  if (idx > -1) {
    cart.items.splice(idx, 1); // 用 splice 删除
    cart.updatedAt = new Date();
    await cart.save();
  }
  return cart;
}

//quantity update

//clear cart
export async function clearCart(userId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;
  // 使用 splice 清空 DocumentArray
  cart.items.splice(0, cart.items.length);
  cart.updatedAt = new Date();
  await cart.save();
  return cart;
}