import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import User from '../models/User';

// Middleware to inject schoolId into request based on authenticated user
export const injectSchoolId = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const user = await User.findById(req.user.id).select('schoolId role');
    
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // SuperAdmin can access all schools, others are restricted to their school
    if (user.role !== 'SuperAdmin' && !user.schoolId) {
      res.status(403).json({ message: 'User not associated with any school' });
      return;
    }

    // Attach schoolId to request for downstream use
    req.schoolId = user.schoolId?.toString();
    req.user.role = user.role;
    
    next();
  } catch (error) {
    res.status(500).json({ message: 'Error validating school access' });
  }
};

// Middleware to enforce school data isolation
export const enforceSchoolIsolation = (req: AuthRequest, res: Response, next: NextFunction): void => {
  // SuperAdmin can bypass school isolation
  if (req.user?.role === 'SuperAdmin') {
    next();
    return;
  }

  // For other roles, ensure schoolId is present
  if (!req.schoolId) {
    res.status(403).json({ message: 'School access required' });
    return;
  }

  next();
};

// Extend AuthRequest interface
declare module './auth.middleware' {
  interface AuthRequest {
    schoolId?: string;
  }
}
