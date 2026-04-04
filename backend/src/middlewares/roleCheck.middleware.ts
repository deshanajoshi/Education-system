import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

type Role = 'SuperAdmin' | 'SchoolAdmin' | 'Teacher' | 'Student' | 'Parent';

// Middleware factory to check if user has required role(s)
export const requireRole = (...allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user?.role) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403).json({ 
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}` 
      });
      return;
    }

    next();
  };
};

// Specific role checkers
export const superAdminOnly = requireRole('SuperAdmin');
export const schoolAdminOnly = requireRole('SuperAdmin', 'SchoolAdmin');
export const teacherOnly = requireRole('SuperAdmin', 'SchoolAdmin', 'Teacher');
export const studentOnly = requireRole('Student');
export const parentOnly = requireRole('Parent');
