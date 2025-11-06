import Order from '../models/order.model.js';
import Cart from '../models/cart.model.js';
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'your_stripe_secret');

function generateOrderNumber(userId: string): string {
    const timestamp = Date.now(); // current timestamp
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0'); // 4 digit random number
    return `ORD-${userId}-${timestamp}-${random}`;
}


export async function createOrderFromCart(userId: string, address: any) {
    const orderNumber = generateOrderNumber(userId);
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        throw new Error('Cart is empty');
    }

    const totalPrice = cart.items.reduce((sum, item) => {
        const product = item.product as any; // type assertion
        return sum + (product.price * item.quantity);
    }, 0);

    //todo: apply discounts, taxes, shipping fees -- redis

    const order = new Order({
        orderNumber,
        user: userId,
        products: cart.items.map(item => ({ product: item.product, quantity: item.quantity })),
        totalPrice,
        address,
    });

    await order.save();

    // Clear the cart items after creating the order
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    return order;

}

//process payment
export async function processPayment(orderNumber: string, paymentMethodId: string) {
    const order = await Order.findById(orderNumber)
    if (!order) throw new Error('Order not found');

    //
    const paymentIntent = await stripe.paymentIntents.create({
        amount: order.totalPrice * 100, // Stripe 用分
        currency: 'sgd',
        payment_method: paymentMethodId,
        confirm: true,
    });

    if (paymentIntent.status === 'succeeded') {
        order.status = 'paid';
        await order.save();
    }

    return paymentIntent;
}