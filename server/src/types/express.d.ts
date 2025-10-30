import {Request} from 'express';

declare global {
    namespace Express{
        interface Request {
            user?: { 
                id: string;    // user ID
                role: string;  // user role (e.g. 'admin' or 'user')
            };
        }
    }
}