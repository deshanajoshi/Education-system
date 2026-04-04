import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Exam from '../models/Exam';
import Result from '../models/Result';

// Create new exam
export const createExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId;
    const createdBy = req.user?.id;

    if (!schoolId || !createdBy) {
      res.status(400).json({ message: 'School ID and user ID required' });
      return;
    }

    const exam = await Exam.create({
      ...req.body,
      schoolId,
      createdBy,
    });

    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Error creating exam', error });
  }
};

// Get all exams for a school
export const getAllExams = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.schoolId;
    const { page = 1, limit = 10, class: className, section, subject } = req.query;

    const query: any = { schoolId };
    if (className) query.class = className;
    if (section) query.section = section;
    if (subject) query.subject = subject;

    const exams = await Exam.find(query)
      .populate('createdBy', 'name email')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ date: -1 });

    const total = await Exam.countDocuments(query);

    res.json({
      exams,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exams', error });
  }
};

// Get exam by ID
export const getExamById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!exam) {
      res.status(404).json({ message: 'Exam not found' });
      return;
    }

    // Check school access
    if (req.schoolId && exam.schoolId.toString() !== req.schoolId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exam', error });
  }
};

// Update exam
export const updateExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      res.status(404).json({ message: 'Exam not found' });
      return;
    }

    // Check school access
    if (req.schoolId && exam.schoolId.toString() !== req.schoolId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const updatedExam = await Exam.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedExam);
  } catch (error) {
    res.status(500).json({ message: 'Error updating exam', error });
  }
};

// Delete exam
export const deleteExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      res.status(404).json({ message: 'Exam not found' });
      return;
    }

    // Check school access
    if (req.schoolId && exam.schoolId.toString() !== req.schoolId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    await Exam.findByIdAndDelete(req.params.id);
    // Also delete associated results
    await Result.deleteMany({ examId: req.params.id });

    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting exam', error });
  }
};

// Publish exam results
export const publishExamResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      res.status(404).json({ message: 'Exam not found' });
      return;
    }

    exam.isPublished = true;
    await exam.save();

    // Publish all results for this exam
    await Result.updateMany(
      { examId: exam._id },
      { isPublished: true, publishedAt: new Date() }
    );

    res.json({ message: 'Exam results published successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing results', error });
  }
};
