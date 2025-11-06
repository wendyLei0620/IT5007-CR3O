import { Schema, model, Types } from 'mongoose';

const ProductSchema = new Schema({
  serialNumber: { type: String, required: true, unique: true }, // serial number of product
  name: { type: String, required: true, trim: true }, // name of product
  description: { type: String, required: true },      // description of product
  price: { type: Number, required: true, min: 0 },    // price of product
  // !!!calculate price to be completed
  imageUrl: { type: String },                         // image URL of product
  stlUrl: { type: String, required: true },            // STL file URL
  owner: { type: Types.ObjectId, ref: 'User', required: true }, // owner of product
  material: { type: String, required: true },         // material of product
  dimensions: {                                       // dimensions of product
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    depth: { type: Number, required: true }
  },
  createdAt: { type: Date, default: Date.now }
  //todo:status field? 
});

export default model('Product', ProductSchema);