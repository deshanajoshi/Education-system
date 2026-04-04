import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Timetable from '../models/Timetable';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GET /api/timetable?studentClass=10A
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const getTimetable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentClass, section, teacherId } = req.query;
    const schoolId = req.schoolId;
    
    const query: any = { schoolId };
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
export const addTimetableEntry = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentClass, section, day, timeSlot, subject } = req.body;
    const schoolId = req.schoolId;
    
    const entry = await Timetable.create({ 
      schoolId,
      studentClass, 
      section, 
      day, 
      timeSlot, 
      subject 
    });
    res.status(201).json(entry);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// POST /api/timetable/generate
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const generateTimetable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentClass, section, subjects } = req.body;
    const schoolId = req.schoolId;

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
    await Timetable.deleteMany({ schoolId, studentClass, section });

    // ── Build new entries ─
    const newEntries = [];
    let subjectIndex = 0;

    for (const day of days) {
      for (const slot of slots) {
        if (slot === '12:15-13:15') {
          // Lunch Break
          newEntries.push({ 
            schoolId,
            studentClass, 
            section, 
            day, 
            timeSlot: slot, 
            subject: 'Lunch Break' 
          });
        } else {
          const subject = subjectList[subjectIndex % subjectList.length];
          subjectIndex++;
          newEntries.push({ 
            schoolId,
            studentClass, 
            section, 
            day, 
            timeSlot: slot, 
            subject 
          });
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
    console.error('[Timetable] Generate error:', error.message, error.errors);
    res.status(500).json({ message: error.message, detail: error.errors });
  }
};
