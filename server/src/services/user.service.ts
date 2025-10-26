import User from '../models/user.models.js';
import { type IUserData } from '../models/user.models.js';

import jwt, { type Secret, type SignOptions} from 'jsonwebtoken';

import { sendVerificationEmail } from '../utils/email.utils.js';

import * as crypto from 'crypto';

const JWT_SECRET: Secret = (process.env.JWT_SECRET || '57f853e2177239b365d57f1da3d9b85feab64eb2e804b47f4ba9c761623a43b2') as Secret;
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '7d';

const VERIFY_TOKEN_EXPIRATION = 60 * 60 * 1000;


export class AuthError extends Error {
    constructor(message: string, public status: number = 401) {
        super(message);
        this.name = 'AuthError';
    }
}

export class UserService {
    /**
     * Generate and send a verification email to the user
     * @param user
     * @returns verification token or null if email sending fails
     */
    private static async generateAndSendVerificationEmail(user: any): Promise<string | null> {
        if (user.emailProvider !== 'Email' && user.email) {
            return null;
        }
        const verificationToken = crypto.randomBytes(32).toString('hex'); // Generate a random token
        const hashedToken = crypto.createHash('sha256').update(verificationToken).digest('hex'); // Hash the token before saving

        user.emailVerificationToken = hashedToken;
        user.emailVerificationTokenExpires = new Date(Date.now() + VERIFY_TOKEN_EXPIRATION);
        await user.save();

        try {
            await sendVerificationEmail(user.email, verificationToken);
            console.log('Verification email sent successfully');
            console.log('Verification token (for testing):', verificationToken);
            return verificationToken;
        } catch (error) {
            console.error('Failed to send verification email:', error);
            return null;
        }
    }

    /**
     * Create a new user
     * @param userData
     * @returns
     */
    static async create(userData: any): Promise<IUserData> {
        const u = new User(userData);

        try {
            await u.save();
            console.log('Save user successfully, ID:', u.id);
            await this.generateAndSendVerificationEmail(u);
            return u.toJSON() as IUserData;
        } catch (error) {
            console.error('Failed to create user:', error);
            throw error;
        }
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

    /**
     * Verify user's email with token
     * @param token verification token
     * @returns verification result
     */
    static async verifyEmail(token: string): Promise<{ ok: boolean; message: string; }> {
        try {
            const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

            const user = await User.findOne({
                emailVerificationToken: hashedToken,
                emailVerificationTokenExpires: { $gt: new Date() },
            });

            if (!user) {
                return { 
                    ok: false, 
                    message: 'Invalid or expired token' 
                };
            }
        
            user.isEmailVerified = true;
            user.emailVerificationToken = undefined;
            user.emailVerificationTokenExpires = undefined;

            await user.save();

            return { 
                ok: true, 
                message: 'Email verified successfully' 
            };
        } catch (error) {
            console.error('Error verifying email:', error);
            throw new AuthError('Email verification failed', 500);
        }
    }

    /**
     * Resend verification email
     */
    static async resendVerificationEmail(userId: string): Promise<boolean> {
        const user = await User.findById(userId);
        if (!user || !user.email) {
            return false;
        }

        const result = await this.generateAndSendVerificationEmail(user);
        return result !== null;
    }

    /**
     * Check if user's email is verified
     * @param userId
     * @returns verification status
     */
    static async checkEmailVerified(userId: string): Promise<boolean> {
        const user = await User.findById(userId);
        return user ? user.isEmailVerified : false;
    }
}
