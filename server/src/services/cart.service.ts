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

//remove from cart (decrease quantity by 1, or remove if quantity is 1)
export async function removeFromCart(userId: string, productId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;

  // find the index of the product to operate on
  const idx = cart.items.findIndex(
    (i: any) => i.product.toString() === productId
  );
  if (idx > -1) {
    if (cart.items[idx].quantity > 1) {
      // if quantity > 1, decrease by 1
      cart.items[idx].quantity -= 1;
    } else {
      // if quantity = 1, remove the item
      cart.items.splice(idx, 1);
    }
    cart.updatedAt = new Date();
    await cart.save();
  }
  return cart;
}

//clear cart
export async function clearCart(userId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;
  // Clear DocumentArray using splice
  cart.items.splice(0, cart.items.length);
  cart.updatedAt = new Date();
  await cart.save();
  return cart;
}

//toggle selected status of a product in cart
export async function toggleSelectProduct(userId: string, productId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;

  const item = cart.items.find(
    (i: any) => i.product.toString() === productId
  );
  if (item) {
    item.selected = !item.selected;
    cart.updatedAt = new Date();
    await cart.save();
  }
  return cart;
}