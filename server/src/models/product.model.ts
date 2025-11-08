import { Schema, model, Types } from 'mongoose';

enum Color {
  WHITE = '#FFFFFF',
  GRAY = '#808080',
  ORANGE = '#FFA500'
}

const ProductSchema = new Schema({
  serialNumber: { type: String, required: true, unique: true }, // serial number of product
  name: { type: String, required: true, trim: true }, // name of product
  price: { type: Number, min: 0 },                    // price of product (determined after slicing)
  // !!!calculate price to be completed
  imageUrl: { type: String },                         // image URL of product
  owner: { type: Types.ObjectId, ref: 'User', required: true }, // owner of product
  material: { type: String, required: true },         // material of product
  color: { 
    type: String, 
    required: true,
    enum: Object.values(Color) // validate against enum values
  },                                                   // color of product
  dimensions: {                                       // original dimensions of STL file (optional reference)
    width: { type: Number },
    height: { type: Number },
    depth: { type: Number }
  },
  gcodeFileUrl: { type: String },             // S3 URL of sliced G-code file
  createdAt: { type: Date, default: Date.now }
  //todo:status field? 
});

export { Color };
export default model('Product', ProductSchema);