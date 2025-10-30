import jwt from 'jsonwebtoken';
import { type Request, type Response, type NextFunction } from 'express';

//get JWT secret from environment variables
const JWT_SECRET = process.env.JWT_SECRET || '57f853e2177239b365d57f1da3d9b85feab64eb2e804b47f4ba9c761623a43b2';

/**
 * 
 * @param req 
 * @param res 
 * @param next 
 * @returns 
 */
export function authenticateJWT(req: Request, res: Response, next: NextFunction) {
    // Get the token from the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ ok: false, error: 'Authorization header missing' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
        req.user = { id: decoded.id, role: decoded.role }; // attach id and role to request
        next();
    } catch (err) {
        return res.status(403).json({ ok: false, error: 'Invalid or expired token' });
    }
}