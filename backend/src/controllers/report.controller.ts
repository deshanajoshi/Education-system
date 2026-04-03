import { Request, Response } from 'express';
import Student from '../models/Student';
import Mark from '../models/Mark';
import Attendance from '../models/Attendance';

export const getStudentReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Fetch Student data
    const student = await Student.findById(id);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    // Fetch marks for the student
    const marks = await Mark.find({ studentId: id });
    
    // Fetch attendance summary
    const totalDays = await Attendance.countDocuments({ studentId: id });
    const presentDays = await Attendance.countDocuments({ studentId: id, status: 'Present' });
    
    let attendancePercentage = 0;
    if (totalDays > 0) {
      attendancePercentage = Math.round((presentDays / totalDays) * 100);
    }

    res.status(200).json({
      student,
      marks,
      attendance: {
        totalDays,
        presentDays,
        percentage: attendancePercentage
      }
    });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
