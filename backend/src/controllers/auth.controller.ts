import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User';

const generateToken = (id: string, role: string) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET as string, { expiresIn: '30d' });
};

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role: role || 'Teacher'
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id as string, user.role)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    console.log('[Login] Attempt for email:', email);
    
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('[Login] User not found:', email);
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }
    
    console.log('[Login] User found:', { email: user.email, role: user.role });
    
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    console.log('[Login] Password valid:', isPasswordValid);

    if (user && isPasswordValid) {
      console.log('[Login] Success for:', email);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id as string, user.role)
      });
    } else {
      console.log('[Login] Invalid password for:', email);
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error: any) {
    console.error('[Login] Error:', error);
    res.status(500).json({ message: error.message });
  }
};
