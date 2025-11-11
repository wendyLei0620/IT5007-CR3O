import { Schema } from 'mongoose';

const AddressSchema = new Schema({
  recipient: { type: String, required: true }, 
  phone: { type: String, required: true },     
  country: { type: String, required: true },   
  city: { type: String, required: true },
  detail: { type: String, required: true },    
  postalCode: { type: String, required: true }
}, { _id: true });
// The option { _id: true } enables automatic generation of _id field for this subdocument schema.
// This allows each address to have a unique identifier for update/delete operations.

export default AddressSchema;
export { AddressSchema };