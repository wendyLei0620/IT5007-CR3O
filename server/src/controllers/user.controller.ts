import type { Request, Response } from 'express';
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';


import User from '../models/user.models.js';

const JWT_SECRET: Secret = (process.env.JWT_SECRET || '') as Secret;
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '7d';

const formatValidationError = (err: any) => {
  if (err.name === 'ValidationError') {
    const errors: { [key: string]: string } = {};
    for (const field in err.errors) {
      errors[field] = err.errors[field].message;
    }
    return { message: 'Validation Error', errors };
  }
  return { message: err.message || 'An unknown error occurred' };
}


export const list = async (_req: Request, res: Response) => {
  const users = await User.find().lean();
  res.json(users);
};

export const create = async (req: Request, res: Response) => {
  try {
    const u = new User(req.body);
    await u.save();
    res.status(201).json(u);
  } catch (err: any) {
    const formattedError = formatValidationError(err);
    res.status(400).json({ error: formattedError.message, details: formattedError.errors });
  }
};

/**
 * @desc Authenticate user and generate JWT token
 * @route POST /api/users/login
 * @access Public
 */
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email }).select('+password');

    if(!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Do check when email verification feature is implemented
    // if (user.emailProvider === 'Email' && !user.isEmailVerified) {
    //   return res.status(403).json({ error: 'Email not verified' });
    // }

    if (!JWT_SECRET) {
      console.error('JWT_SECRET is not defined');
      return res.status(500).json({ error: 'Server configuration error' });
    }
    // Password is correct, generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as SignOptions
    );

    // Respond with token
    // For security, do not include password in the response
    const userResponse = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      avatar: user.avatar,
      isEmailVerified: user.isEmailVerified,
    };

    res.json({
      success: true,
      token,
      user: userResponse,
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}