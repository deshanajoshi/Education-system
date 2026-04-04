import { Request, Response } from 'express';
import Student from '../models/Student';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GET /api/students
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const getStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const page  = parseInt(req.query.page  as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip  = (page - 1) * limit;

    const query = { isArchived: false };

    const [data, total] = await Promise.all([
      Student.find(query).skip(skip).limit(limit),
      Student.countDocuments(query),
    ]);

    res.json({ data, total, page, limit });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/students
//
// Roll number rules:
//   ✅ Valid   : "101", "ROLL-2024-001", "S12A", "23-B"
//   ❌ Invalid : "abc xyz" (space), "@stud" (special char), "1" (too short)
//   ❌ Invalid : random gibberish like "asdf!#%" or "roll no 5"
//
// Uniqueness: rollNo must be unique within the same class + section.
// Required : name, rollNo, studentClass, section
// Optional : dob (string), parentContact (string)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ROLL_NO_REGEX = /^[A-Za-z0-9-]{2,20}$/;

export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, rollNo, studentClass, section, dob, parentContact } = req.body;

    // ── 1. Required field check ─────────────────────────────────
    if (!name || !rollNo || !studentClass || !section) {
      res.status(400).json({
        message: 'Missing required fields.',
        required: {
          name:         '(string) Full student name',
          rollNo:       '(string) 2-20 alphanumeric chars or hyphens — e.g. "101" or "ROLL-2024-001"',
          studentClass: '(string) e.g. "10"',
          section:      '(string) e.g. "A"',
        },
        example: {
          name:          'Riya Sharma',
          rollNo:        'ROLL-2024-005',
          studentClass:  '10',
          section:       'A',
          dob:           '2009-03-22',    // optional
          parentContact: '9876543210',    // optional
        },
      });
      return;
    }

    // ── 2. Roll number format check ────────────────────────────
    if (!ROLL_NO_REGEX.test(rollNo)) {
      res.status(400).json({
        message: 'Invalid roll number format.',
        reason:
          'Roll number must be 2–20 characters using only letters (A-Z), digits (0-9), or hyphens (-). ' +
          'No spaces, special characters, or symbols are allowed.',
        valid_examples:   ['101', 'ROLL-2024-001', 'S12A', '23-B', '0042'],
        invalid_examples: ['abc xyz', '@stud1', 'roll no 5', '!001', 'a'],
      });
      return;
    }

    // ── 3. Duplicate check within same class + section ─────────
    const normalised   = rollNo.toUpperCase().trim();
    const normClass    = studentClass.trim();
    const normSection  = section.toUpperCase().trim();

    const exists = await Student.findOne({
      rollNo:       normalised,
      studentClass: normClass,
      section:      normSection,
      isArchived:   false,
    });

    if (exists) {
      res.status(409).json({
        message: `Roll number "${normalised}" is already assigned to a student in Class ${normClass} – Section ${normSection}.`,
        suggestion:
          'Use a different roll number. ' +
          `Try "${normalised}-2" or the next sequential number.`,
      });
      return;
    }

    // ── 4. Create student ────────────────────────────────────────
    const student = await Student.create({
      name:          name.trim(),
      rollNo:        normalised,
      studentClass:  normClass,
      section:       normSection,
      dob:           dob           || undefined,
      parentContact: parentContact || undefined,
    });

    res.status(201).json(student);
  } catch (error: any) {
    // Handle Mongoose duplicate-key error (E11000) as a safety net
    if (error.code === 11000) {
      res.status(409).json({
        message: 'A student with this roll number already exists in the same class and section.',
        detail:  error.message,
      });
      return;
    }
    // Surface real Mongoose validation errors
    res.status(500).json({ message: error.message, detail: error.errors });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PUT /api/students/:id
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);
    if (student) {
      // If rollNo is being updated, validate format
      if (req.body.rollNo && !ROLL_NO_REGEX.test(req.body.rollNo)) {
        res.status(400).json({
          message: 'Invalid roll number format.',
          reason:  'Roll number must be 2–20 alphanumeric characters or hyphens (e.g. "101" or "ROLL-2024-001").',
        });
        return;
      }
      student.name          = (req.body.name          || student.name).trim();
      student.rollNo        = req.body.rollNo ? req.body.rollNo.toUpperCase().trim() : student.rollNo;
      student.studentClass  = (req.body.studentClass  || student.studentClass).trim();
      student.section       = req.body.section ? req.body.section.toUpperCase().trim() : student.section;
      student.dob           = req.body.dob           || student.dob;
      student.parentContact = req.body.parentContact || student.parentContact;
      const updated = await student.save();
      res.json(updated);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DELETE /api/students/:id  (soft archive)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);
    if (student) {
      student.isArchived = true;
      await student.save();
      res.json({ message: 'Student safely archived' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
