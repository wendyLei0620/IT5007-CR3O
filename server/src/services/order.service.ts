import Order from '../models/order.model.js';
import Cart from '../models/cart.model.js';
import Stripe from 'stripe';
import { Types } from 'mongoose';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'your_stripe_secret');

function generateOrderNumber(userId: string): string {
    const timestamp = Date.now(); // current timestamp
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0'); // 4 digit random number
    return `ORD-${userId}-${timestamp}-${random}`;
}

/**
 * Get order by ID
 */
export async function getOrderById(orderId: string) {
    try {
        const query = Types.ObjectId.isValid(orderId) ? { _id: new Types.ObjectId(orderId) } : { orderNumber: orderId };
        const order = await Order.findOne(query).populate('products.product').lean();
        return order;
    } catch (error) {
        console.error('Error fetching order by ID:', error);
        return null;
    }
}


/**
 * Create order from selected items in cart
 * Only includes items with selected: true
 */
export async function createOrderFromCart(userId: string, addressId: string) {
    const orderNumber = generateOrderNumber(userId);
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
        throw new Error('Cart is empty');
    }

    // Filter only selected items
    const selectedItems = cart.items.filter((item: any) => item.selected);
    if (selectedItems.length === 0) {
        throw new Error('No items selected for checkout');
    }

    // Calculate prices
    let subTotal = 0;
    selectedItems.forEach((item: any) => {
        const product = item.product as any;
        subTotal += product.price * item.quantity;
    });

    // TODO: apply discounts, taxes, shipping fees from redis or config
    const shippingFee = 10;
    const tax = subTotal * 0.09; // Example: 9% tax
    const discount = 0; // Placeholder for discount logic
    const totalPrice = subTotal + shippingFee + tax - discount;

    const order = new Order({
        orderNumber,
        user: userId,
        products: selectedItems.map((item: any) => ({ 
            product: item.product, 
            quantity: item.quantity 
        })),
        subTotal,
        shippingFee,
        tax,
        discount,
        totalPrice,
        addressId,
        status: 'pending'
    });

    await order.save();

    // Remove selected items from cart
    const remainingItems = cart.items.filter((item: any) => !item.selected);
    await Cart.findOneAndUpdate({ user: userId }, { items: remainingItems });

    return order;
}

/**
 * Process payment for order
 */
export async function processPayment(orderId: string, paymentMethodId: string) {
    const order = await Order.findById(orderId);
    if (!order) throw new Error('Order not found');

    if (order.status !== 'pending') {
        throw new Error('Order is not pending');
    }

    const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(order.totalPrice * 100), // Stripe uses cents
        currency: 'sgd',
        payment_method: paymentMethodId,
        confirm: true,
    });

    if (paymentIntent.status === 'succeeded') {
        order.status = 'paid';
        order.updatedAt = new Date();
        await order.save();
    }

    return paymentIntent;
}

/**
 * Cancel order (only pending orders can be cancelled)
 */
export async function cancelOrder(orderId: string, userId: string) {
    const order = await Order.findById(orderId);
    
    if (!order) throw new Error('Order not found');
    
    // Verify ownership
    if (order.user.toString() !== userId) {
        throw new Error('Unauthorized: you cannot cancel this order');
    }

    if (order.status !== 'pending') {
        throw new Error(`Cannot cancel order with status: ${order.status}`);
    }

    order.status = 'cancelled';
    order.updatedAt = new Date();
    await order.save();

    // Return cancelled items to cart
    const cart = await Cart.findOne({ user: userId });
    if (cart) {
        for (const product of order.products) {
            cart.items.push({
                product: product.product,
                quantity: product.quantity,
                selected: false
            });
        }
        cart.updatedAt = new Date();
        await cart.save();
    }

    return order;
}