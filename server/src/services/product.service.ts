import Product from '../models/product.model.js';
import { Types } from 'mongoose';

//generate unique product serial number
function generateProductNumber(userId: string): string {
    const timestamp = Date.now(); // current timestamp
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0'); // 4 digit random number
    return `PROD-${userId}-${timestamp}-${random}`;
}

//create product
export async function createProduct(userId: string, productData: any): Promise<string> {
    const serialNumber = generateProductNumber(userId);
    const product = new Product({
        ...productData,
        serialNumber,
        owner: userId,
    });
    await product.save();
    return product.id;  // return the product ID
}
