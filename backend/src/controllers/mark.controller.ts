import { Request, Response } from 'express';
import Mark from '../models/Mark';
import AuditLog from '../models/AuditLog';

// Helper: compute grade letter from percentage
const computeGrade = (marks: number, totalMarks: number): string => {
  const pct = (marks / totalMarks) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GET /api/marks
// Query params (all optional):
//   studentId   — filter by MongoDB student _id
//   studentClass— filter by class (looks up students first)
//   subject     — filter by subject name (e.g. "Mathematics")
//   examType    — filter by exam type (e.g. "midterm", "final")
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const getMarks = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId, studentClass, subject, examType } = req.query;

    const page  = parseInt(req.query.page  as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip  = (page - 1) * limit;

    const query: any = {};

    if (studentId)  query.studentId = studentId;
    if (subject)    query.subject   = subject;
    if (examType)   query.examType  = examType;

    // If studentClass supplied, resolve it via student collection
    if (studentClass && !studentId) {
      const Student = (await import('../models/Student')).default;
      const studentIds = await Student.find({ studentClass, isArchived: false }).select('_id');
      query.studentId = { $in: studentIds.map((s: any) => s._id) };
    }

    const [data, total] = await Promise.all([
      Mark.find(query)
        .populate('studentId', 'name rollNo studentClass section')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Mark.countDocuments(query),
    ]);

    res.json({ data, total, page, limit });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/marks
// Body: { studentId, subject, marks, totalMarks?, examType }
// Upserts (one mark per student + subject + examType)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const addMark = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId, subject, marks, totalMarks, examType } = req.body;

    if (!studentId || !subject || marks === undefined || !examType) {
      res.status(400).json({
        message: 'Missing required fields.',
        required: {
          studentId: '(MongoDB _id)',
          subject:   '(subject name, e.g. "Mathematics")',
          marks:     '(number)',
          examType:  '(e.g. "midterm", "final", "quiz")',
        },
      });
      return;
    }

    const total = totalMarks || 100;
    const grade = computeGrade(Number(marks), total);

    const markEntry = await Mark.findOneAndUpdate(
      { studentId, subject, examType },
      { marks: Number(marks), totalMarks: total, grade },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    // Audit log
    await AuditLog.create({
      actionType:   'GRADE_MODIFIED',
      performedBy:  (req as any).user?.id || 'System',
      targetEntity: 'Mark',
      entityId:     markEntry._id,
      details:      `Updated marks for student ${studentId} in ${subject} (${examType}) to ${marks}/${total} — Grade: ${grade}`,
    });

    res.status(201).json(markEntry);
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(409).json({ message: 'Mark entry already exists for this student, subject, and exam type.' });
      return;
    }
    res.status(500).json({ message: error.message, detail: error.errors });
  }
};
