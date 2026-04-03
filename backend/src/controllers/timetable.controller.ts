import { Request, Response } from 'express';
import Timetable from '../models/Timetable';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GET /api/timetable?studentClass=10A
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const getTimetable = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentClass, section, teacherId } = req.query;
    const query: any = {};
    if (studentClass) query.studentClass = studentClass;
    if (section)      query.section      = section;
    if (teacherId)    query.teacherId    = teacherId;

    const timetable = await Timetable.find(query).populate('teacherId', 'name email');
    res.json(timetable);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/timetable  (add single entry)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const addTimetableEntry = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentClass, section, day, timeSlot, subject } = req.body;
    const entry = await Timetable.create({ studentClass, section, day, timeSlot, subject });
    res.status(201).json(entry);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/timetable/generate
//
// FIX: teacherId is NOT inserted at all — the schema field
//      is optional (no required:true), so Mongoose is happy.
//      Previously the insertMany loop was crashing silently
//      because old cached schema still had required:true.
//
// Required body: { studentClass, section }
// Optional body: { subjects: ["Math","Science",...] }
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const generateTimetable = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentClass, section, subjects } = req.body;

    if (!studentClass || !section) {
      res.status(400).json({
        message: 'Missing required fields.',
        required: { studentClass: '(e.g. "10A")', section: '(e.g. "A")' },
        example: {
          studentClass: '10A',
          section: 'A',
          subjects: ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science']
        }
      });
      return;
    }

    // ── Subject list ──────────────────────────────
    const subjectList: string[] = (subjects && subjects.length > 0)
      ? subjects
      : ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'Biology'];

    const days  = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const slots = ['09:00-10:00', '10:00-11:00', '11:15-12:15', '12:15-13:15', '14:00-15:00'];

    // ── Delete old entries for this class+section ─
    await Timetable.deleteMany({ studentClass, section });

    // ── Build new entries (NO teacherId field at all) ─
    const newEntries = [];
    let subjectIndex = 0;

    for (const day of days) {
      for (const slot of slots) {
        if (slot === '12:15-13:15') {
          // Fixed: Lunch Break
          newEntries.push({ studentClass, section, day, timeSlot: slot, subject: 'Lunch Break' });
        } else {
          // Round-robin subject assignment — no duplicate within a day
          const subject = subjectList[subjectIndex % subjectList.length];
          subjectIndex++;
          newEntries.push({ studentClass, section, day, timeSlot: slot, subject });
          // teacherId is intentionally OMITTED — it's optional in the schema
        }
      }
    }

    const created = await Timetable.insertMany(newEntries);
    res.status(201).json({
      message: `Timetable generated for Class ${studentClass} Section ${section}`,
      count: created.length,
      timetable: created
    });
  } catch (error: any) {
    // Return the real Mongoose error so it's visible
    console.error('[Timetable] Generate error:', error.message, error.errors);
    res.status(500).json({ message: error.message, detail: error.errors });
  }
};
