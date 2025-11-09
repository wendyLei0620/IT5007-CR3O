import { Schema, model, Types } from 'mongoose';

const CartSchema = new Schema({
  user: { type: Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      product: { type: Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, default: 1 },
      selected: { type: Boolean, default: true }  // indicates if the item is selected for checkout
    }
  ],
  updatedAt: { type: Date, default: Date.now }
});

export default model('Cart', CartSchema);