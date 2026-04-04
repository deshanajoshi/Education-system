import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Teacher from '../models/Teacher';
import User from '../models/User';
import bcrypt from 'bcryptjs';

// Create new teacher
export const createTeacher = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, employeeId, department, subjects, classes } = req.body;
    const schoolId = req.schoolId;

    if (!schoolId) {
      res.status(400).json({ message: 'School ID required' });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email, schoolId });
    if (existingUser) {
      res.status(400).json({ message: 'Email already registered in this school' });
      return;
    }

    // Create user account
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'Teacher',
      schoolId,
    });

    // Create teacher profile
    const teacher = await Teacher.create({
      schoolId,
      userId: user._id,
      employeeId: employeeId.toUpperCase(),
      department,
      subjects: subjects || [],
      classes: classes || [],
      joiningDate: new Date(),
    });

    res.status(201).json({
      message: 'Teacher created successfully',
      teacher: await teacher.populate('userId', 'name email role'),
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating teacher', error });
  }
};

// Get all teachers for a school
export const getAllTeachers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId;
    const { page = 1, limit = 10, search = '' } = req.query;

    const query: any = { schoolId, isActive: true };
    
    const teachers = await Teacher.find(query)
      .populate('userId', 'name email role')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    const total = await Teacher.countDocuments(query);

    res.json({
      teachers,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teachers', error });
  }
};

// Get teacher by ID
export const getTeacherById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('userId', 'name email role');

    if (!teacher) {
      res.status(404).json({ message: 'Teacher not found' });
      return;
    }

    // Check school access
    if (req.schoolId && teacher.schoolId.toString() !== req.schoolId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher', error });
  }
};

// Update teacher
export const updateTeacher = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      res.status(404).json({ message: 'Teacher not found' });
      return;
    }

    // Check school access
    if (req.schoolId && teacher.schoolId.toString() !== req.schoolId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const updatedTeacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('userId', 'name email role');

    res.json(updatedTeacher);
  } catch (error) {
    res.status(500).json({ message: 'Error updating teacher', error });
  }
};

// Delete teacher (soft delete)
export const deleteTeacher = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      res.status(404).json({ message: 'Teacher not found' });
      return;
    }

    // Check school access
    if (req.schoolId && teacher.schoolId.toString() !== req.schoolId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    teacher.isActive = false;
    await teacher.save();

    res.json({ message: 'Teacher deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting teacher', error });
  }
};

// Calculate and update teacher workload
export const updateTeacherWorkload = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      res.status(404).json({ message: 'Teacher not found' });
      return;
    }

    const { totalClasses, totalHours } = req.body;

    teacher.workload = {
      totalClasses: totalClasses || teacher.workload.totalClasses,
      totalHours: totalHours || teacher.workload.totalHours,
    };

    await teacher.save();

    res.json({ message: 'Workload updated successfully', teacher });
  } catch (error) {
    res.status(500).json({ message: 'Error updating workload', error });
  }
};
