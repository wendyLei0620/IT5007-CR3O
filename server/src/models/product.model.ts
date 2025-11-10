import { Schema, model, Types } from 'mongoose';

enum Material {
  PLA = 'PLA',
  ABS = 'ABS',
  PETG = 'PETG',
  Resin = 'Resin'
}

const ProductSchema = new Schema({
  serialNumber: { type: String, required: true, unique: true }, // serial number of product
  name: { type: String, required: true, trim: true }, // name of product
  price: { type: Number, required: true, min: 0 },    // price of product (set after slicing)
  imageUrl: { type: String, required: true },        // image URL of product
  owner: { type: Types.ObjectId, ref: 'User', required: true }, // owner of product
  material: { 
    type: String, 
    required: true,
    enum: Object.values(Material) // validate against enum values
  },                                                   // material of product
  color: { 
    type: String, 
    required: true,
    // Store hex color code (e.g., '#FFFFFF', '#808080', '#FFA500')
    match: /^#[0-9A-Fa-f]{6}$/
  },                                                   // color of product (hex code)
  dimensions: {                                       // original dimensions of STL file (optional reference)
    width: { type: Number },
    height: { type: Number },
    depth: { type: Number }
  },
  gcodeKey: { type: String },             // S3 key of sliced G-code file
  gcodeLocalName: { type: String, required: true },      // local name of sliced G-code file
  createdAt: { type: Date, default: Date.now }
  //todo:status field? 
});

export { Material };
export default model('Product', ProductSchema);