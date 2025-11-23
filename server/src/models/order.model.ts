import { Schema, model, Types } from 'mongoose';

const OrderSchema = new Schema({
  orderNumber: { type: String, required: true, unique: true }, // order number
  user: { type: Types.ObjectId, ref: 'User', required: true }, // ordered user
  products: [
    {
      product: { type: Types.ObjectId, ref: 'Product', required: true }, // product in order
      quantity: { type: Number, required: true, min: 1 }                 // quantity of product
    }
  ],
  subTotal: { type: Number, required: true, min: 0 },   // subtotal price before tax and shipping
  shippingFee: { type: Number, required: true, min: 0 }, // shipping fee
  tax: { type: Number, required: true, min: 0 },         // tax amount
  totalPrice: { type: Number, required: true, min: 0 }, // total price of order
  discount: { type: Number, min: 0 },    // discount amount
  status: { 
    type: String, 
    enum: ['pending', 'paid', 'printing','finished printing', 'shipped', 'completed', 'cancelled'], 
    default: 'pending' 
  }, // status of order
  addressId: { type: String, required: true },  // addressId from User.addresses            // address of order
  createdAt: { type: Date, default: Date.now },         // creation time
  updatedAt: { type: Date, default: Date.now }          // update time
});

export default model('Order', OrderSchema);