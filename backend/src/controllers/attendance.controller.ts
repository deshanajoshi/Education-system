import { Request, Response } from 'express';
import Attendance from '../models/Attendance';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GET /api/attendance
// Query: date, studentClass, section, studentId, page, limit
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const getAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { date, studentClass, section, studentId } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;
    const query: any = {};

    if (studentId) {
      query.studentId = studentId;
    }
    if (studentClass) {
      query.studentClass = studentClass;
    }
    if (section) {
      query.section = section;
    }
    if (date) {
      // Match the full day regardless of time-of-day
      const start = new Date(date as string);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(date as string);
      end.setUTCHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const [data, total] = await Promise.all([
      Attendance.find(query).skip(skip).limit(limit).populate('studentId', 'name rollNo'),
      Attendance.countDocuments(query),
    ]);
    res.json({ data, total, page, limit });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/attendance
// Body: { studentId, date, status, studentClass, section }
// Upserts — one record per student per day
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const markAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId, date, status, studentClass, section } = req.body;

    if (!studentId || !date || !status) {
      res.status(400).json({ message: 'studentId, date, and status are required.' });
      return;
    }

    const day = new Date(date);
    day.setUTCHours(0, 0, 0, 0);

    // Fetch student's class/section if not provided
    let cls = studentClass;
    let sec = section;
    if (!cls || !sec) {
      const Student = (await import('../models/Student')).default;
      const stu = await Student.findById(studentId).select('studentClass section');
      cls = stu?.studentClass || 'N/A';
      sec = stu?.section || 'N/A';
    }

    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date: day },
      { status, studentClass: cls, section: sec },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(attendance);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/attendance/batch
// Body: { records: [{ studentId, date, status }] }
// Each record has its own date — processes them individually.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const batchAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { records } = req.body;

    if (!Array.isArray(records) || records.length === 0) {
      res.status(400).json({ message: 'records array is required and must not be empty.' });
      return;
    }

    // Pre-fetch student class/section for all unique studentIds
    const Student = (await import('../models/Student')).default;
    const studentIds = [...new Set(records.map((r: any) => r.studentId))];
    const students = await Student.find({ _id: { $in: studentIds } }).select('_id studentClass section');
    const studentMap = new Map(students.map((s: any) => [s._id.toString(), s]));

    const ops = records.map((record: any) => {
      const day = new Date(record.date);
      day.setUTCHours(0, 0, 0, 0);
      const stu = studentMap.get(record.studentId);
      return {
        updateOne: {
          filter: { studentId: record.studentId, date: day },
          update: {
            $set: {
              status:       record.status,
              studentClass: stu?.studentClass || record.studentClass || 'N/A',
              section:      stu?.section      || record.section      || 'N/A',
            },
          },
          upsert: true,
        },
      };
    });

    const result = await Attendance.bulkWrite(ops);
    res.status(200).json({
      message: `Batch attendance saved: ${result.upsertedCount} new, ${result.modifiedCount} updated.`,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
