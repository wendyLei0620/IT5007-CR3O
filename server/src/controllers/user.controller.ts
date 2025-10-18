import type { Request, Response } from 'express';
import User from '../models/user.models.js';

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
    res.status(400).json({ error: err.message });
  }
};