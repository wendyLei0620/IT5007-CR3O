import type { Request, Response } from 'express';
import { UserService, AuthError } from '../services/user.service.js';


// ------------------------------------------------------------
// 1. List Users
// ------------------------------------------------------------
export const list = async (_req: Request, res: Response) => {
  try {
    const users = await UserService.list();
    res.json({ ok: true, data: users });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to retrieve users' });
  }
}

// ------------------------------------------------------------
// 2. Create User
// ------------------------------------------------------------
export const create = async (req: Request, res: Response) => {
  try {
    const newUser = await UserService.create(req.body);
    res.status(201).json({ 
      ok: true, 
      data: newUser,
      message: 'User created successfully. Please check your email to verify your account.'
    });
  } catch (err: any) {
    console.error('Error creating user:', err);
    res.status(err.status ||500).json({ 
      ok: false, 
      error: 'Failed to create user' 
    });
  }
}

// ------------------------------------------------------------
// 3. User Login
// ------------------------------------------------------------
/**
 * @desc Authenticate user and return JWT token
 * @route POST api/users/login
 * @access Public
 */
export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required' });
    }

    try {
      const { token, user } = await UserService.authenticate({ email, password });
      res.json({
        success: true,
        token,
        user
      });
    } catch (err: any) {
      if( err instanceof AuthError ){
        return res.status(err.status).json({ ok: false, error: err.message });
      }

      console.error('Login error:', err);
      res.status(500).json({ ok: false, error: 'Server error during authentication' });
    }
};