import { count } from 'console';
import { Schema, model, Types } from 'mongoose';

const AddressSchema = new Schema({
  recipient: { type: String, required: true }, 
  phone: { type: String, required: true },     
  country: { type: String, required: true },   
  province: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  detail: { type: String, required: true },    
  postalCode: { type: String }
}, { _id: false });
// The option { _id: false } disables automatic generation of _id field for this subdocument schema.
// This is useful when AddressSchema is used as an embedded document in other models (e.g., Order),
// and you do not need a unique _id for each address instance.

export default model('Address', AddressSchema);