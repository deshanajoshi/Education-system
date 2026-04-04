import { Request, Response } from 'express';
import Student from '../models/Student';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';
import User from '../models/User';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const totalStudents = await Student.countDocuments({ isArchived: false });
    
    // Calculate Average Attendance (Today or overall, let's do overall for now)
    const totalAttendanceRecords = await Attendance.countDocuments();
    const presentRecords = await Attendance.countDocuments({ status: 'Present' });
    let averageAttendance = 0;
    if (totalAttendanceRecords > 0) {
      averageAttendance = Math.round((presentRecords / totalAttendanceRecords) * 100);
    } else {
      averageAttendance = 100; // default to 100% if no records
    }

    // Pending Grades count isn't explicitly defined, let's just count total marks entered as "processed"
    // Or for demo purposes, just return a fixed or calculated number
    const totalMarks = await Mark.countDocuments();
    const pendingGrades = Math.max(0, totalStudents * 5 - totalMarks); // Assuming 5 subjects per student

    const totalTeachers = await User.countDocuments({ role: 'Teacher' });

    res.status(200).json({
      totalStudents,
      averageAttendance,
      pendingGrades,
      totalTeachers,
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
};

export const getAtRiskStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const agg = await Attendance.aggregate([
      {
        $group: {
          _id: '$studentId',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
        },
      },
      {
        $addFields: {
          attendanceRate: { $divide: ['$present', '$total'] },
        },
      },
      {
        $match: { attendanceRate: { $lt: 0.75 } },
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $project: {
          _id: 0,
          studentId: '$_id',
          name: '$student.name',
          rollNo: '$student.rollNo',
          attendanceRate: { $round: [{ $multiply: ['$attendanceRate', 100] }, 1] },
        },
      },
      { $sort: { attendanceRate: 1 } },
    ]);

    res.status(200).json(agg);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching at-risk students', error: error.message });
  }
};

export const getDashboardCharts = async (req: Request, res: Response): Promise<void> => {
  try {
    // For weekly attendance trend, let's aggregate last 7 days
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const attendanceAgg = await Attendance.aggregate([
      { $match: { date: { $gte: lastWeek } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    const weeklyAttendance = attendanceAgg.map(day => ({
      day: new Date(day._id).toLocaleDateString('en-US', { weekday: 'short' }),
      percentage: Math.round((day.present / day.total) * 100)
    }));

    // For subject performance averages
    const performanceAgg = await Mark.aggregate([
      {
        $group: {
          _id: "$subject",
          average: { $avg: { $multiply: [{ $divide: ["$marks", { $ifNull: ["$totalMarks", 100] }] }, 100] } }
        }
      }
    ]);

    const subjectPerformance = performanceAgg.map(subj => ({
      subject: subj._id,
      averageScore: Math.round(subj.average)
    }));

    res.status(200).json({
      weeklyAttendance: weeklyAttendance.length > 0 ? weeklyAttendance : [
        { day: 'Mon', percentage: 85 },
        { day: 'Tue', percentage: 90 },
        { day: 'Wed', percentage: 80 },
        { day: 'Thu', percentage: 95 },
        { day: 'Fri', percentage: 88 },
      ],
      subjectPerformance: subjectPerformance.length > 0 ? subjectPerformance : [
        { subject: 'Math', averageScore: 78 },
        { subject: 'English', averageScore: 85 },
        { subject: 'Science', averageScore: 82 },
      ]
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching chart data', error: error.message });
  }
};
