import type { Request, Response } from 'express';
import { UserService } from '../services/user.service.js';
import { ok } from 'assert';

// ------------------------------------------------------------
// 1. Verify Email
// ------------------------------------------------------------

export async function verifyEmail(req: Request, res: Response) {
    try {
        const { token } = req.query;

        if (!token || typeof token !== 'string') {
            return res.status(400).json({
                ok: false,
                message: 'Verification token is required'
            });
        }

        const result = await UserService.verifyEmail(token);
        
        if (result.ok) {
            // return res.redirect(`${process.env.FRONTEND_URL}/email-verified`);
            return res.json({
                ok: true,
                message: result.message
            });
        } else {
            // return res.redirect(`${process.env.FRONTEND_URL}/email-verification-failed?message=${encodeURIComponent(result.message)}`);
            return res.status(400).json({
                ok: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Error in verifyEmail controller:', error);
        res.status(500).json({
            ok: false,
            message: 'Internal server error'
        });
    }
}

// ------------------------------------------------------------
// 2. Resend Verification Email
// ------------------------------------------------------------

export async function resendVerificationEmail(req: Request, res: Response) {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                ok: false,
                message: 'User ID is required'
            });
        }

        const result = await UserService.resendVerificationEmail(userId);

        if (result) {
            return res.json({
                ok: true,
                message: 'Verification email resent successfully'
            });
        } else {
            return res.status(400).json({
                ok: false,
                message: 'Failed to resend verification email'
            });
        }
    } catch (error) {
        console.error('Error in resendVerificationEmail controller:', error);
        res.status(500).json({
            ok: false,
            message: 'Internal server error'
        });
    }
}

