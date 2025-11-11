import { Document, Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';

import {ROLES, EMAIL_PROVIDERS} from '../constants/index.js';
import AddressSchema from './address.model.js';

export interface IAddress {
  _id: any; // Mongoose ObjectId
  recipient: string;
  phone: string;
  country: string;
  city: string;
  detail: string;
  postalCode: string;
}

export interface IUserData {
  email: string;
  phoneNumber?: string;
  userName?: string;
  password?: string;
  avatar?: string;
  role: typeof ROLES[keyof typeof ROLES];
  emailProvider?: typeof EMAIL_PROVIDERS[keyof typeof EMAIL_PROVIDERS];
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  addresses?: IAddress[];
  createdAt: Date;
  updatedAt: Date;
  emailVerificationToken?: string;
  emailVerificationTokenExpires?: Date;
}

export interface IUser extends Document, IUserData {
  // Method to compare passwords
  comparePassword: (candidatePassword: string) => Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: function(this: IUser) {
        return this.emailProvider === EMAIL_PROVIDERS.Email; // Email is required only for 'Email' provider
      },
      trim: true,
      unique: true,
      sparse: true, // Allow multiple docs with null email, useful for social logins
    },
    phoneNumber: { type: String },
    userName: { type: String },
    password: {
      type: String,
      required: function(this: IUser) {
        return this.emailProvider === EMAIL_PROVIDERS.Email;
      },
      minlength: 6,
      select: false, // Exclude password field by default
    },
    role: { 
      type: String, 
      enum: Object.values(ROLES), 
      default: ROLES.User 
    },
    emailProvider: {
      type: String,
      enum: Object.values(EMAIL_PROVIDERS), 
      default: EMAIL_PROVIDERS.Email,
    },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String },
    emailVerificationTokenExpires: { type: Date },
    addresses: [AddressSchema]  // Array of embedded addresses
  },
  { 
    timestamps: true,
    // Hook to modify JSON output
    toJSON: {
      transform(doc, ret){
        const retObj = ret as Record<string, any>;
        retObj.id = retObj._id;
        delete retObj._id;
        delete retObj.__v;
        delete retObj.password; // Exclude password from JSON responses

      }
    }}
);

// Schema middleware to hash password before saving
UserSchema.pre('save', async function (next) {
  // if password is not modified, proceed to next middleware
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
})

// Instance method to compare passwords
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) {
    return false;
  }
  return await bcrypt.compare(candidatePassword, this.password);
}

export default model<IUser>('User', UserSchema);