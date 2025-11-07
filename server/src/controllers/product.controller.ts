import type { Request, Response } from 'express';
import { createProduct } from "../services/product.service.js";

export async function createProductController(req: Request, res: Response) {
    const userId = req.user?.id; // get userId from JWT
    if (!userId) {
        return res.status(401).json({ ok: false, error: 'Missing userId' });
    }
    const { name, description, price, stlUrl, material, dimensions } = req.body;
    // if (!name || !description || !price || !stlUrl || !material || !dimensions) {
    //     return res.status(400).json({ ok: false, error: 'Missing required product fields' });
    // }

    try {
        const product = await createProduct(userId, {
            name,
            description,
            price,
            stlUrl,
            material,
            dimensions
        });
        return res.status(201).json({ ok: true, data: product });
    } catch (error) {
        console.error('Error creating product:', error);
        return res.status(500).json({ ok: false, error: 'Failed to create product' });
    }
}