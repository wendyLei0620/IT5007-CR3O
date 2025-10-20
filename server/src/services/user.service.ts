import User from '../models/user.models.js';
import jwt, { type Secret, type SignOptions} from 'jsonwebtoken';

import { type IUser, type IUserData } from '../models/user.models.js';

const JWT_SECRET: Secret = (process.env.JWT_SECRET || '57f853e2177239b365d57f1da3d9b85feab64eb2e804b47f4ba9c761623a43b2') as Secret;
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '7d';


export class AuthError extends Error {
    constructor(message: string, public status: number = 401) {
        super(message);
        this.name = 'AuthError';
    }
}

export class UserService {
    /**
     * Create a new user
     * @param userData
     * @returns
     */
    static async create(userData: any): Promise<IUserData> {
        const u = new User(userData);
        await u.save();
        return u.toJSON() as IUserData;
    }

    /**
     * Get all users
     * @returns
     */
    static async list(): Promise<IUserData[]> {
        return await User.find().lean();
    }

    /**
     * Authenticate user and generate JWT token
     * @param email
     * @param password
     * @returns
     */
    static async authenticate({ email, password }: { email: string; password: string; }): Promise<{ user: IUserData, token: string; }> {
        if (!JWT_SECRET) {
            console.error('JWT_SECRET is not defined');
            throw new AuthError('Server configuration error', 500);
        }

        const user = await User.findOne({ email }).select('+password');

        if(!user || !user.password) {
            throw new AuthError('Invalid email or password', 401);
        }

        const isMatch = await user.comparePassword(password);
        if(!isMatch) {
            throw new AuthError('Invalid email or password', 401);
        }

        // Do check when email verification feature is implemented
        // if (user.emailProvider === 'Email' && !user.isEmailVerified) {
        //   throw new AuthError('Email not verified', 403);
        // }
        const playload = { id: user.id, role: user.role };
        let token: string;
        try{
            token = jwt.sign(
                playload,
                JWT_SECRET as Secret,
                { expiresIn: JWT_EXPIRES_IN } as SignOptions
            );
        } catch (err) {
            console.error('Error signing JWT:', err);
            throw new AuthError('Token generation failed', 500);
        }


        const userResponse = user.toJSON() as IUserData;
        // delete (userResponse as any).password; // Password is already excluded in toJSON

        return {
            user: userResponse,
            token
        };
    }
}