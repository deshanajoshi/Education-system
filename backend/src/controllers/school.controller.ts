import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import School from '../models/School';

// Create new school (SuperAdmin only)
export const createSchool = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, code, email, phone, address, subscription } = req.body;

    // Check if school code already exists
    const existingSchool = await School.findOne({ code: code.toUpperCase() });
    if (existingSchool) {
      res.status(400).json({ message: 'School code already exists' });
      return;
    }

    const school = await School.create({
      name,
      code: code.toUpperCase(),
      email,
      phone,
      address,
      subscription: {
        plan: subscription?.plan || 'basic',
        startDate: subscription?.startDate || new Date(),
        endDate: subscription?.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        isActive: true,
      },
    });

    res.status(201).json(school);
  } catch (error) {
    res.status(500).json({ message: 'Error creating school', error });
  }
};

// Get all schools (SuperAdmin only)
export const getAllSchools = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const schools = await School.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    const total = await School.countDocuments(query);

    res.json({
      schools,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching schools', error });
  }
};

// Get school by ID
export const getSchoolById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const school = await School.findById(req.params.id);
    
    if (!school) {
      res.status(404).json({ message: 'School not found' });
      return;
    }

    // Non-SuperAdmin can only view their own school
    if (req.user?.role !== 'SuperAdmin' && req.schoolId !== school._id.toString()) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    res.json(school);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching school', error });
  }
};

// Update school
export const updateSchool = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const school = await School.findById(req.params.id);
    
    if (!school) {
      res.status(404).json({ message: 'School not found' });
      return;
    }

    // Check permissions
    if (req.user?.role !== 'SuperAdmin' && req.schoolId !== school._id.toString()) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const updatedSchool = await School.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedSchool);
  } catch (error) {
    res.status(500).json({ message: 'Error updating school', error });
  }
};

// Delete school (SuperAdmin only)
export const deleteSchool = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const school = await School.findById(req.params.id);
    
    if (!school) {
      res.status(404).json({ message: 'School not found' });
      return;
    }

    // Soft delete by setting isActive to false
    school.isActive = false;
    await school.save();

    res.json({ message: 'School deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting school', error });
  }
};
